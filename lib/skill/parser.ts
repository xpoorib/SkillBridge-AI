/**
 * Markdown + YAML frontmatter parsing.
 *
 * This is intentionally dependency-free and defensive: skill files come from
 * many authors, so we never throw on malformed input — we extract what we can
 * and let the analyzer report the problems.
 */

import type { CodeBlock, Heading } from "./types";

export interface ParsedDocument {
  hasFrontmatter: boolean;
  frontmatter: Record<string, unknown>;
  frontmatterRaw: string;
  body: string;
  frontmatterErrors: string[];
}

/**
 * Extract a leading YAML frontmatter block delimited by `---` lines.
 * Returns the raw frontmatter text (without delimiters) or null.
 */
export function extractFrontmatter(content: string): string | null {
  // Frontmatter must be the very first thing in the file (spec requirement).
  // Match an optional BOM, then `---` at the start of line 1.
  const normalized = content.replace(/^﻿/, "");
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(normalized);
  return match ? match[1] : null;
}

/**
 * A small, safe YAML-subset parser that handles the frontmatter fields the
 * Agent Skills spec defines:
 *   - `key: value` (scalars, quoted strings, inline flow maps)
 *   - `metadata:` block maps of `key: value`
 *   - `allowed-tools:` space-separated strings
 *
 * It is NOT a full YAML implementation. It is deliberately tolerant and only
 * produces strings/string-maps, which is everything SkillBridge needs.
 */
export function parseFrontmatter(raw: string): {
  data: Record<string, unknown>;
  errors: string[];
} {
  const data: Record<string, unknown> = {};
  const errors: string[] = [];
  const lines = raw.split(/\r?\n/);
  let currentMap: Record<string, string> | null = null;

  const unquote = (v: string): string => {
    const trimmed = v.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return trimmed.slice(1, -1);
    }
    return trimmed;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    // Skip blank lines and comments within the block.
    if (!trimmed || trimmed.startsWith("#")) continue;

    const indented = /^\s/.test(line);

    // Indented entry inside a block map (e.g. metadata:).
    if (currentMap && indented) {
      const m = /^([A-Za-z0-9_.-]+):\s*(.*)$/.exec(trimmed);
      if (m) {
        currentMap[m[1]] = unquote(m[2]);
        continue;
      }
      errors.push(`Line ${i + 1}: unexpected content "${trimmed}" while parsing a map field`);
      continue;
    }

    // Indented but no active map — not a top-level field.
    if (indented) continue;

    // A non-indented line ends any active map block.
    currentMap = null;

    const m = /^([A-Za-z0-9_.-]+):\s*(.*)$/.exec(line);
    if (!m) {
      errors.push(`Line ${i + 1}: unexpected content "${trimmed}"`);
      continue;
    }

    const key = m[1];
    const value = m[2];

    if (value === "") {
      // Start of a nested block map (metadata:).
      if (key === "metadata") {
        const map: Record<string, string> = {};
        data.metadata = map;
        currentMap = map;
      } else {
        data[key] = "";
      }
      continue;
    }

    // Inline flow map: { a: b, c: d }
    if (value.trim().startsWith("{") && value.trim().endsWith("}")) {
      const inner = value.trim().slice(1, -1).trim();
      const map: Record<string, string> = {};
      if (inner) {
        for (const pair of inner.split(",")) {
          const pm = /^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/.exec(pair.trim());
          if (pm) map[pm[1]] = unquote(pm[2]);
        }
      }
      data[key] = map;
      continue;
    }

    data[key] = unquote(value);
  }

  return { data, errors };
}

/**
 * Parse the body after frontmatter into structural elements:
 * headings and fenced code blocks.
 */
export function parseBody(body: string): { headings: Heading[]; codeBlocks: CodeBlock[] } {
  const headings: Heading[] = [];
  const codeBlocks: CodeBlock[] = [];
  const lines = body.split("\n");

  let inFence = false;
  let fenceLang = "";
  let fenceStart = 0;
  let fenceBuf: string[] = [];

  const flushFence = () => {
    codeBlocks.push({
      lang: fenceLang,
      content: fenceBuf.join("\n"),
      line: fenceStart,
    });
    fenceBuf = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = /^(\s*)(```|~~~)\s*([\w+-]*)\s*$/.exec(line);

    if (inFence) {
      if (/^```\s*$/.test(line) || /^~~~\s*$/.test(line)) {
        flushFence();
        inFence = false;
        fenceLang = "";
      } else {
        fenceBuf.push(line);
      }
      continue;
    }

    if (fenceMatch) {
      inFence = true;
      fenceLang = fenceMatch[3] || "";
      fenceStart = i + 1;
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(line);
    if (headingMatch) {
      headings.push({
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
        line: i + 1,
      });
    }
  }

  // If the file ends while still inside a fence, keep what we have.
  if (inFence && fenceBuf.length) {
    flushFence();
  }

  return { headings, codeBlocks };
}

/** Parse a full document into frontmatter + structured body. */
export function parseDocument(content: string): ParsedDocument {
  const rawFm = extractFrontmatter(content);
  const frontmatterErrors: string[] = [];
  let frontmatter: Record<string, unknown> = {};
  let frontmatterRaw = "";
  let body = content;

  if (rawFm !== null) {
    const { data, errors } = parseFrontmatter(rawFm);
    frontmatter = data;
    frontmatterRaw = rawFm;
    frontmatterErrors.push(...errors);
    // Body is everything after the closing `---`.
    const normalized = content.replace(/^﻿/, "");
    body = normalized.replace(/^---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/, "");
  }

  return {
    hasFrontmatter: rawFm !== null,
    frontmatter,
    frontmatterRaw,
    body,
    frontmatterErrors,
  };
}
