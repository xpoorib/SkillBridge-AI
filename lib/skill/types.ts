/**
 * Core type definitions for the SkillBridge AI analysis engine.
 *
 * Everything here is a pure, serializable shape so the analysis can be computed
 * once on the client (or in an API route) and shared across the dashboard.
 */

/** A detected dependency category. */
export interface Dependency {
  /** Package manager / runtime, e.g. "python", "npm", "shell". */
  kind: string;
  /** The specific package or tool reference found in the file. */
  detail: string;
  /** Evidence snippet from the file. */
  evidence: string;
}

/** A capability the skill states it provides. */
export type Capability = string;

/** A tool or capability the skill appears to reference. */
export interface ToolReference {
  name: string;
  /** Where it was referenced: frontmatter or body. */
  source: "frontmatter" | "body";
}

/** Detected code block. */
export interface CodeBlock {
  lang: string;
  content: string;
  line: number;
}

/** A heading found in the skill body. */
export interface Heading {
  level: number;
  text: string;
  line: number;
}

/** The recognized skill formats SkillBridge can detect. */
export type SkillFormatKind =
  | "agent-skills" // SKILL.md with valid frontmatter (the open standard)
  | "partial-skill" // SKILL.md but missing/invalid frontmatter
  | "markdown" // plain Markdown, no skill frontmatter
  | "unknown";

export interface FormatDetection {
  kind: SkillFormatKind;
  /** Human readable label. */
  label: string;
  /** 0..1 confidence that this is the intended format. */
  confidence: number;
  /** Reasons for the detection, surfaced to the user. */
  reasons: string[];
  /** Spec-style label of the recognized format. */
  standard: string;
}

export interface SkillAnalysis {
  filename: string;
  /** Raw, unmodified content as provided by the user. */
  raw: string;
  byteLength: number;
  lineCount: number;
  wordCount: number;

  // Frontmatter / metadata
  hasFrontmatter: boolean;
  frontmatter: Record<string, unknown>;
  frontmatterRaw: string;
  body: string;

  // Recognized metadata fields
  name: string | null;
  description: string | null;
  license: string | null;
  compatibility: string | null;
  allowedTools: string[];
  metadata: Record<string, string>;

  // Structure
  format: FormatDetection;
  headings: Heading[];
  codeBlocks: CodeBlock[];

  // Extracted signals
  dependencies: Dependency[];
  tools: ToolReference[];
  requirements: string[];
  capabilities: string[];
  usageExamples: string[];
  limitations: string[];

  // Simple-language summary
  overview: string;

  // Validation
  warnings: string[];
  isValidSkill: boolean;
}
