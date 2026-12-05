/**
 * Export / package building.
 *
 * Assembles the file map for the "Export Center": the original (untouched)
 * skill, every platform installation guide, and every converted platform
 * skill — all as separate files under a clean directory structure ready to be
 * zipped.
 */

import type { PlatformModule } from "@/lib/platforms/types";
import type { CompatibilityResult } from "./compatibility";
import type { ConvertedSkill } from "./converter";
import { buildInstallationGuide } from "./guide";
import type { SkillAnalysis } from "./types";

export interface ExportFile {
  /** Path inside the zip, e.g. "skillbridge-export/original/SKILL.md". */
  path: string;
  content: string;
}

export interface ExportPackage {
  root: string;
  files: ExportFile[];
  /** Counts for the UI summary. */
  counts: {
    guides: number;
    converted: number;
    total: number;
  };
}

function safeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "skill";
}

export function buildExportPackage(
  analysis: SkillAnalysis,
  platforms: PlatformModule[],
  compatibility: CompatibilityResult[],
  converted: ConvertedSkill[],
): ExportPackage {
  const root = `skillbridge-${safeName(analysis.name || analysis.filename.replace(/\.[^.]+$/, ""))}`;
  const files: ExportFile[] = [];

  // 1. The original, untouched skill.
  const originalName = analysis.filename || "SKILL.md";
  files.push({
    path: `${root}/original/${originalName}`,
    content: analysis.raw,
  });

  // 2. A README describing the package.
  files.push({
    path: `${root}/README.md`,
    content: buildPackageReadme(analysis, platforms, compatibility),
  });

  // 3. One installation guide per platform.
  const compatById = new Map(compatibility.map((c) => [c.platformId, c]));
  for (const platform of platforms) {
    const compat = compatById.get(platform.id);
    if (!compat) continue;
    const guide = buildInstallationGuide(analysis, platform, compat);
    files.push({
      path: `${root}/guides/${platform.id}-installation-guide.md`,
      content: guide,
    });
  }

  // 4. One converted skill package per platform.
  for (const conv of converted) {
    const dir = `${root}/platforms/${conv.platformId}`;
    files.push({
      path: `${dir}/SKILL.md`,
      content: conv.skillFile.content,
    });
    for (const support of conv.supportingFiles) {
      files.push({
        path: `${dir}/${support.path}`,
        content: support.content,
      });
    }
  }

  return {
    root,
    files,
    counts: {
      guides: platforms.length,
      converted: converted.length,
      total: files.length,
    },
  };
}

function buildPackageReadme(
  analysis: SkillAnalysis,
  platforms: PlatformModule[],
  compatibility: CompatibilityResult[],
): string {
  const name = analysis.name ?? analysis.filename;
  const L: string[] = [];
  L.push(`# SkillBridge AI — Export Package`);
  L.push("");
  L.push(`Skill: **${name}**`);
  L.push(`Source file: \`${analysis.filename}\``);
  L.push(`Format: ${analysis.format.label}`);
  L.push("");
  L.push("## What's inside");
  L.push("");
  L.push("- `original/` — your original skill file, unmodified.");
  L.push("- `guides/` — a step-by-step installation guide for each supported platform.");
  L.push("- `platforms/<platform>/` — an adapted SKILL.md (plus supporting files) for each platform.");
  L.push("");
  L.push("## Platform compatibility");
  L.push("");
  L.push("| Platform | Status | Score |");
  L.push("| --- | --- | --- |");
  for (const c of compatibility) {
    const p = platforms.find((x) => x.id === c.platformId);
    if (!p) continue;
    L.push(`| ${p.name} | ${c.status} | ${c.score}/100 |`);
  }
  L.push("");
  L.push(
    "All instructions are grounded in each platform's official documentation. Verify against the sources listed in each guide before relying on them.",
  );
  L.push("");
  return L.join("\n");
}
