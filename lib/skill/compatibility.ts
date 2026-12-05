/**
 * Platform compatibility computation.
 *
 * Turns a SkillAnalysis + a PlatformModule into an honest compatibility
 * verdict: status, a 0–100 score, required modifications, supported vs
 * unsupported features (specific to what this skill uses), and install
 * requirements.
 */

import type { PlatformModule } from "@/lib/platforms/types";
import type { SkillAnalysis } from "./types";

export type CompatibilityStatus =
  | "excellent" // works natively, no changes
  | "good" // works with minor changes
  | "needs-work" // needs meaningful changes
  | "manual"; // no native skill support; paste/manual approach

export interface CompatibilityResult {
  platformId: string;
  status: CompatibilityStatus;
  score: number;
  summary: string;
  requiredModifications: string[];
  installRequirements: string[];
  supportedFeatures: string[];
  unsupportedFeatures: string[];
  /** Does the platform support what this skill actually uses? */
  scriptsCompatible: boolean;
  usesScripts: boolean;
  notes: string[];
}

/** Does the skill appear to depend on executing code? */
export function skillUsesScripts(analysis: SkillAnalysis): boolean {
  if (analysis.dependencies.some((d) => ["python", "npm", "shell", "go", "rust"].includes(d.kind))) {
    return true;
  }
  if (analysis.allowedTools.some((t) => ["bash", "shell", "python", "node", "code"].includes(t.toLowerCase()))) {
    return true;
  }
  const body = analysis.body.toLowerCase();
  return /\b(run|execute|execute the|call|invoke)\s+(this\s+)?(script|script\.|the\s+\.sh|python|node)\b/.test(body) ||
    /scripts\//.test(body);
}

function statusFromScore(score: number, supportsFormat: boolean): CompatibilityStatus {
  if (!supportsFormat) return "manual";
  if (score >= 90) return "excellent";
  if (score >= 70) return "good";
  if (score >= 45) return "needs-work";
  return "manual";
}

export function computeCompatibility(
  analysis: SkillAnalysis,
  platform: PlatformModule,
): CompatibilityResult {
  const usesScripts = skillUsesScripts(analysis);
  const scriptsCompatible = platform.supportsScripts || !usesScripts;

  // Start from a baseline and adjust.
  let score = 100;
  const reasons: string[] = [];

  if (!platform.supportsSkillFormat) {
    score = 40;
    reasons.push("This platform has no native SKILL.md support.");
  } else if (!analysis.isValidSkill) {
    score -= 25;
    reasons.push("The skill is not a valid Agent Skills SKILL.md, so it needs frontmatter fixes first.");
  } else {
    score -= 5;
  }

  if (analysis.description && analysis.description.length > 1024) {
    score -= 8;
    reasons.push("The description exceeds 1024 characters.");
  }

  if (usesScripts && !platform.supportsScripts) {
    score -= 25;
    reasons.push("This skill uses scripts, which this platform does not execute.");
  }

  // Long files are more likely to need splitting for progressive-disclosure platforms.
  if (analysis.lineCount > 500) {
    score -= 6;
    reasons.push("The main file exceeds the recommended ~500 lines; splitting helps progressive disclosure.");
  }

  score = Math.max(0, Math.min(100, score));
  const status = statusFromScore(score, platform.supportsSkillFormat);

  // Split platform features into supported / unsupported, grounded in the
  // platform module (never fabricated).
  const supportedFeatures = platform.features
    .filter((f) => f.supported)
    .map((f) => (f.note ? `${f.feature} — ${f.note}` : f.feature));
  const unsupportedFeatures = platform.features
    .filter((f) => !f.supported)
    .map((f) => (f.note ? `${f.feature} — ${f.note}` : f.feature));

  const requiredModifications = [...platform.requiredModifications];
  if (!analysis.isValidSkill && platform.supportsSkillFormat) {
    requiredModifications.unshift(
      "Fix the skill's frontmatter: add a valid `name` and a `description` so platforms can discover it.",
    );
  }
  if (usesScripts && !platform.supportsScripts) {
    requiredModifications.push(
      "Remove or rephrase script-execution steps — this platform will not run bundled scripts.",
    );
  }

  const summary = buildSummary(status, platform, analysis, usesScripts, scriptsCompatible);

  return {
    platformId: platform.id,
    status,
    score,
    summary,
    requiredModifications,
    installRequirements: platform.installRequirements,
    supportedFeatures,
    unsupportedFeatures,
    scriptsCompatible,
    usesScripts,
    notes: platform.notes,
  };
}

function buildSummary(
  status: CompatibilityStatus,
  platform: PlatformModule,
  analysis: SkillAnalysis,
  usesScripts: boolean,
  scriptsCompatible: boolean,
): string {
  const name = analysis.name ?? "This skill";
  switch (status) {
    case "excellent":
      return `${name} works on ${platform.name} with no changes — ${platform.name} reads SKILL.md natively.`;
    case "good":
      return `${name} works on ${platform.name} with minor changes${
        usesScripts && !scriptsCompatible ? ", though script execution is not supported" : ""
      }.`;
    case "needs-work":
      return `${name} needs meaningful changes to run on ${platform.name}${
        usesScripts && !scriptsCompatible ? ", and bundled scripts will not execute" : ""
      }.`;
    case "manual":
      return `${platform.name} has no native SKILL.md support — you'll need a manual, paste-based setup.`;
  }
}
