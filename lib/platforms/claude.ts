import type { PlatformModule } from "./types";

/**
 * Claude (Anthropic) — the platform that originated the Agent Skills format.
 *
 * Grounded in Anthropic's Agent Skills docs and Claude Code docs.
 */
export const claudePlatform: PlatformModule = {
  id: "claude",
  name: "Claude",
  shortName: "Claude",
  tagline: "Anthropic's agent — the native home of SKILL.md",
  description:
    "Claude Code discovers skills from filesystem directories (.claude/skills), and claude.ai can upload a skill as a ZIP. Claude Code can execute bundled scripts and reads skills with progressive disclosure.",
  icon: "sparkles",
  color: "#d97757",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This project only",
      paths: [".claude/skills/<skill-name>/SKILL.md"],
    },
    {
      scope: "user",
      label: "All your projects",
      paths: ["~/.claude/skills/<skill-name>/SKILL.md"],
    },
    {
      scope: "project",
      label: "Plugin skills",
      paths: ["<plugin>/skills/<skill-name>/SKILL.md"],
    },
  ],

  activation:
    "Claude loads the description at startup and reads the full SKILL.md when a request matches. You can also invoke a skill explicitly by typing /<skill-name>.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts (scripts/)", supported: true, note: "Claude Code can run them; API skills need the code execution tool." },
    { feature: "References & assets", supported: true },
    { feature: "Progressive disclosure", supported: true },
    { feature: "Slash-command invocation (/name)", supported: true },
    { feature: "Skill discovery at startup", supported: true },
    { feature: "Custom GPT-style personas", supported: false, note: "Not a Claude skill concept." },
  ],

  installRequirements: [
    "Claude Code for filesystem-based project/user skills (no API upload needed).",
    "Code execution enabled for skills that run scripts.",
    "For claude.ai: a Pro, Max, Ultra, Team or Enterprise plan with code execution, and a ZIP of the skill folder.",
    "The skill folder name must match the skill's `name` field.",
  ],

  requiredModifications: [
    "The skill `name` must avoid the reserved words 'anthropic' and 'claude'.",
    "Keep the main SKILL.md under ~500 lines / ~5,000 tokens and move detail into references/ files.",
    "For claude.ai, package the skill folder into a ZIP whose root contains the skill directory.",
  ],

  guideSteps: [
    {
      title: "Create the skill directory",
      detail:
        "Create a directory named after the skill under the project or personal skills folder. The directory name must match the skill's `name`.",
      code: "mkdir -p .claude/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Add SKILL.md with valid frontmatter",
      detail:
        "Create SKILL.md inside the directory with `name` and `description` frontmatter followed by your Markdown instructions.",
      code: ".claude/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "Add optional resources",
      detail:
        "Place executable code in scripts/, supplementary docs in references/, and templates or assets in assets/. Reference them from SKILL.md with relative paths.",
      verified: true,
    },
    {
      title: "Let Claude discover it",
      detail:
        "Claude Code picks up skills automatically. No upload step is required for project or personal skills.",
      verified: true,
    },
    {
      title: "Activate and verify",
      detail:
        "Invoke the skill with a slash command or give a request that matches the description. Run /doctor if a skill is not appearing.",
      code: "/your-skill-name",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview",
    "https://code.claude.com/docs/en/commands",
    "https://support.claude.com/en/articles/12512198",
  ],

  notes: [
    "Skills do not sync across surfaces: a skill uploaded to claude.ai is separate from Claude Code skills and the API.",
    "Claude Code's filesystem skills require no API upload at all.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
