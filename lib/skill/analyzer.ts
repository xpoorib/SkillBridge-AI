/**
 * The SkillBridge AI analysis engine.
 *
 * Given raw Markdown content, produce a rich, honest description of the skill:
 * metadata, structure, dependencies, tools, capabilities, requirements,
 * usage examples, limitations, a simple-language overview, and validation
 * warnings.
 *
 * Principles:
 *  - Never invent information. Everything extracted is grounded in the file.
 *  - Never claim a feature exists without evidence.
 *  - Surface problems (bad frontmatter, missing fields) as warnings.
 */

import { countLines, countWords } from "@/lib/utils";
import { parseBody, parseDocument } from "./parser";
import type {
  Capability,
  Dependency,
  FormatDetection,
  SkillAnalysis,
  ToolReference,
} from "./types";

/** A name must match the Agent Skills spec: ^[a-z0-9]+(-[a-z0-9]+)*$ */
const VALID_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Detect the recognized skill format from the parsed document. */
function detectFormat(
  hasFrontmatter: boolean,
  fm: Record<string, unknown>,
  filename: string,
): FormatDetection {
  const reasons: string[] = [];
  const isSkillFile = /skill\.md$/i.test(filename) || /skill/i.test(filename);

  const name = typeof fm.name === "string" ? fm.name : null;
  const description = typeof fm.description === "string" ? fm.description : null;

  if (!hasFrontmatter) {
    reasons.push("No YAML frontmatter block found at the top of the file.");
    return {
      kind: isSkillFile ? "partial-skill" : "markdown",
      label: isSkillFile
        ? "SKILL.md without frontmatter"
        : "Plain Markdown",
      confidence: isSkillFile ? 0.5 : 0.85,
      reasons,
      standard: "Agent Skills (SKILL.md)",
    };
  }

  reasons.push("A YAML frontmatter block is present.");

  const missingName = !name;
  const missingDescription = !description;

  if (missingName || missingDescription) {
    if (missingName) reasons.push("The required `name` field is missing.");
    if (missingDescription) reasons.push("The required `description` field is missing.");
    return {
      kind: "partial-skill",
      label: "SKILL.md with invalid frontmatter",
      confidence: 0.7,
      reasons,
      standard: "Agent Skills (SKILL.md)",
    };
  }

  if (name && !VALID_NAME.test(name)) {
    reasons.push(
      `The "${name}" name uses characters outside the spec (lowercase letters, numbers, and single hyphens only).`,
    );
  } else {
    reasons.push("The `name` field matches the Agent Skills naming rules.");
  }

  if (description && description.length > 1024) {
    reasons.push("The `description` exceeds the 1024-character limit.");
  } else {
    reasons.push("The `description` field is within the 1024-character limit.");
  }

  return {
    kind: "agent-skills",
    label: "Agent Skills (SKILL.md)",
    confidence: 0.98,
    reasons,
    standard: "Agent Skills (SKILL.md)",
  };
}

interface DependencyRule {
  kind: string;
  label: string;
  pattern: RegExp;
}

const DEPENDENCY_RULES: DependencyRule[] = [
  { kind: "python", label: "Python packages", pattern: /(?:pip|pip3|uv|poetry)\s+install\s+[^\n`]+/g },
  { kind: "python", label: "Python runtime", pattern: /python(?:3)?(?:\.\d+)?(?:\s*>=|>=)\s*\d/g },
  { kind: "python", label: "requirements.txt", pattern: /requirements\.txt/g },
  { kind: "npm", label: "npm packages", pattern: /(?:npm|pnpm|yarn)\s+(?:install|add|i)\s+[^\n`]+/g },
  { kind: "npm", label: "Node.js runtime", pattern: /(?:node|bun|deno)\s*(?:\(|--version|>=)|node\.js/g },
  { kind: "shell", label: "Shell scripts", pattern: /\.(?:sh|bash|zsh)\b/g },
  { kind: "go", label: "Go modules", pattern: /go\s+(?:get|mod\s+download|install)\s+[^\n`]+/g },
  { kind: "rust", label: "Rust/Cargo", pattern: /cargo\s+(?:add|install)\s+[^\n`]+/g },
  { kind: "system", label: "System packages", pattern: /(?:apt|apt-get|brew|choco|apk)\s+install\s+[^\n`]+/g },
];

/** Common agent tool names referenced in skill instructions. */
const TOOL_NAMES = [
  "bash",
  "shell",
  "read",
  "read_file",
  "write",
  "write_file",
  "edit",
  "glob",
  "grep",
  "search",
  "webfetch",
  "fetch",
  "web_search",
  "http",
  "curl",
  "code",
  "python",
  "node",
  "terminal",
  "apply_patch",
  "task",
  "todo",
  "mcp",
];

function extractDependencies(content: string): Dependency[] {
  const found: Dependency[] = [];
  const seen = new Set<string>();

  for (const rule of DEPENDENCY_RULES) {
    const matches = content.match(rule.pattern);
    if (!matches) continue;
    for (const match of matches) {
      const detail = match.trim();
      const key = `${rule.kind}:${detail}`;
      if (seen.has(key)) continue;
      seen.add(key);
      found.push({
        kind: rule.kind,
        detail,
        evidence: match.trim(),
      });
    }
  }
  return found;
}

function extractTools(content: string, allowedTools: string[]): ToolReference[] {
  const tools: ToolReference[] = [];
  const seen = new Set<string>();

  const push = (name: string, source: ToolReference["source"]) => {
    const key = name.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    tools.push({ name, source });
  };

  // Frontmatter allowed-tools wins as explicit declarations.
  for (const t of allowedTools) {
    for (const part of t.split(/\s+/)) {
      if (part) push(part, "frontmatter");
    }
  }

  // Body references.
  const lower = content.toLowerCase();
  for (const name of TOOL_NAMES) {
    // Word-boundary-ish match, avoid matching substrings of words.
    const re = new RegExp(`\\b${name}\\b`, "g");
    if (re.test(lower)) push(name, "body");
  }

  return tools;
}

/** Sections that typically describe requirements. */
const REQUIREMENT_HEADINGS = [
  "requirements",
  "prerequisites",
  "dependencies",
  "installation",
  "setup",
  "setup requirements",
];

function extractSectionText(body: string, headings: { level: number; text: string; line: number }[]): {
  requirements: string[];
  capabilities: string[];
  usageExamples: string[];
  limitations: string[];
} {
  const requirements: string[] = [];
  const capabilities: string[] = [];
  const usageExamples: string[] = [];
  const limitations: string[] = [];

  // Find heading ranges.
  const sections: { title: string; start: number; end: number }[] = [];
  for (let i = 0; i < headings.length; i++) {
    const start = headings[i].line;
    const end = i + 1 < headings.length ? headings[i + 1].line : body.split("\n").length + 1;
    sections.push({ title: headings[i].text, start, end });
  }

  const bodyLines = body.split("\n");
  // Line indices that fall inside (or are) fenced code blocks — excluded from
  // section text so raw code doesn't leak into capabilities/limitations etc.
  const inCode = new Set<number>();
  let fenceOpen = false;
  bodyLines.forEach((l, idx) => {
    if (/^\s*(```|~~~)/.test(l)) {
      fenceOpen = !fenceOpen;
      inCode.add(idx);
    } else if (fenceOpen) {
      inCode.add(idx);
    }
  });
  const getSection = (title: string) =>
    sections.find((s) => s.title.toLowerCase().includes(title.toLowerCase()));

  const readSection = (title: string): string[] => {
    const sec = getSection(title);
    if (!sec) return [];
    const result: string[] = [];
    // sec.start is the 1-based line of the heading; iterate the lines after it,
    // stopping before the next heading (sec.end). Skip code-fence lines.
    for (let idx = sec.start; idx < sec.end - 1; idx++) {
      if (inCode.has(idx)) continue;
      const cleaned = bodyLines[idx].replace(/^[-*\d.\s]+/, "").trim();
      if (cleaned.length > 0) result.push(cleaned);
    }
    return result;
  };

  requirements.push(...readSection("requirements"));
  requirements.push(...readSection("prerequisites"));
  requirements.push(...readSection("dependencies"));

  capabilities.push(...readSection("capabilities"));
  capabilities.push(...readSection("what it does"));

  usageExamples.push(...readSection("examples"));
  usageExamples.push(...readSection("usage"));

  limitations.push(...readSection("limitations"));
  limitations.push(...readSection("caveats"));
  limitations.push(...readSection("known issues"));

  return { requirements, capabilities, usageExamples, limitations };
}

/** Derive a simple-language overview from description + first paragraph. */
function deriveOverview(
  description: string | null,
  body: string,
  capabilities: string[],
  name: string | null,
): string {
  const parts: string[] = [];
  const label = name ? `"${name}"` : "This skill";
  if (description) {
    const d = description.trim();
    const phrase = d.length ? d[0].toLowerCase() + d.slice(1) : d;
    parts.push(`${label} is a skill that ${phrase}`);
  } else {
    const firstPara =
      body
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .find((p) => p.length > 0 && !p.startsWith("#")) || "";
    if (firstPara) {
      parts.push(`${label} provides instructions described as: "${firstPara.replace(/^[-*]\s*/, "").trim()}"`);
    } else {
      parts.push(`${label} is a Markdown instruction file.`);
    }
  }
  if (capabilities.length) {
    parts.push(
      `It can: ${capabilities.slice(0, 3).map((c) => c.replace(/\.$/, "")).join("; ")}.`,
    );
  }
  parts.push(
    "SkillBridge AI will tell you exactly which AI platforms can use it and how to install it on each one.",
  );
  return parts.join(" ");
}

/**
 * Analyze a raw skill file and return a complete SkillAnalysis.
 */
export function analyzeSkill(content: string, filename: string): SkillAnalysis {
  const doc = parseDocument(content);
  const { body } = doc;
  const { headings, codeBlocks } = parseBody(body);

  const format = detectFormat(doc.hasFrontmatter, doc.frontmatter, filename);

  const name = typeof doc.frontmatter.name === "string" ? doc.frontmatter.name : null;
  const description =
    typeof doc.frontmatter.description === "string" ? doc.frontmatter.description : null;
  const license = typeof doc.frontmatter.license === "string" ? doc.frontmatter.license : null;
  const compatibility =
    typeof doc.frontmatter.compatibility === "string" ? doc.frontmatter.compatibility : null;

  const allowedToolsRaw =
    typeof doc.frontmatter["allowed-tools"] === "string"
      ? doc.frontmatter["allowed-tools"]
      : "";
  const allowedTools = allowedToolsRaw
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const metadata: Record<string, string> = {};
  if (doc.frontmatter.metadata && typeof doc.frontmatter.metadata === "object") {
    for (const [k, v] of Object.entries(doc.frontmatter.metadata as Record<string, unknown>)) {
      if (typeof v === "string") metadata[k] = v;
    }
  }

  const dependencies = extractDependencies(content);
  const tools = extractTools(content, allowedTools);
  const { requirements, capabilities, usageExamples, limitations } = extractSectionText(
    body,
    headings,
  );

  const overview = deriveOverview(description, body, capabilities, name);

  const warnings: string[] = [];
  warnings.push(...doc.frontmatterErrors.map((e) => `Frontmatter: ${e}`));

  if (!doc.hasFrontmatter) {
    warnings.push(
      "This file has no YAML frontmatter, so it is not a recognized Agent Skills SKILL.md file.",
    );
  }
  if (!name && doc.hasFrontmatter) {
    warnings.push("The `name` field is required by the Agent Skills spec but is missing.");
  }
  if (!description && doc.hasFrontmatter) {
    warnings.push(
      "The `description` field is required by the Agent Skills spec but is missing; without it platforms cannot decide when to use the skill.",
    );
  }
  if (name && !VALID_NAME.test(name)) {
    warnings.push(
      `The name "${name}" is invalid: use lowercase letters, numbers, and single hyphens only, and it must match the parent directory name.`,
    );
  }
  if (name && /(anthropic|claude)/i.test(name)) {
    warnings.push(
      `The name "${name}" uses a reserved word ("anthropic"/"claude") that Claude rejects.`,
    );
  }
  if (description && description.length > 1024) {
    warnings.push("The description exceeds 1024 characters and may be rejected by some platforms.");
  }

  const isValidSkill =
    format.kind === "agent-skills" &&
    !!name &&
    !!description &&
    VALID_NAME.test(name) &&
    !/(anthropic|claude)/i.test(name);

  return {
    filename,
    raw: content,
    byteLength: new Blob([content]).size,
    lineCount: countLines(content),
    wordCount: countWords(content),

    hasFrontmatter: doc.hasFrontmatter,
    frontmatter: doc.frontmatter,
    frontmatterRaw: doc.frontmatterRaw,
    body,

    name,
    description,
    license,
    compatibility,
    allowedTools,
    metadata,

    format,
    headings,
    codeBlocks,

    dependencies,
    tools,
    requirements,
    capabilities,
    usageExamples,
    limitations,

    overview,
    warnings,
    isValidSkill,
  };
}

export type { Capability };
