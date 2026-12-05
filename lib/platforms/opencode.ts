import type { PlatformModule } from "./types";

/**
 * OpenCode.
 *
 * Grounded in OpenCode's official "Agent Skills" documentation.
 */
export const opencodePlatform: PlatformModule = {
  id: "opencode",
  name: "OpenCode",
  shortName: "OpenCode",
  tagline: "Open-source agent — .opencode/skills or .agents/skills",
  description:
    "OpenCode discovers SKILL.md folders from .opencode/skills (project) and ~/.config/opencode/skills (global), and reads .claude/skills and .agents/skills for compatibility. Skills are loaded on demand via the native skill tool and can be permission-gated in opencode.json.",
  icon: "terminal",
  color: "#22c55e",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This project only",
      paths: [
        ".opencode/skills/<skill-name>/SKILL.md",
        ".agents/skills/<skill-name>/SKILL.md",
        ".claude/skills/<skill-name>/SKILL.md",
      ],
    },
    {
      scope: "user",
      label: "Global on this machine",
      paths: [
        "~/.config/opencode/skills/<skill-name>/SKILL.md",
        "~/.agents/skills/<skill-name>/SKILL.md",
        "~/.claude/skills/<skill-name>/SKILL.md",
      ],
    },
  ],

  activation:
    "OpenCode lists available skills (name + description) in the skill tool description and loads one when the agent calls the skill tool with its name. Permissions in opencode.json control access.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts & resources", supported: true },
    { feature: "Progressive disclosure", supported: true },
    { feature: "Permission control via opencode.json", supported: true },
    { feature: "AGENTS.md / CLAUDE.md instructions", supported: true },
    { feature: "Frontmatter `metadata` controlling slash commands", supported: false, note: "OpenCode 1 does not use metadata to control slash commands or automatic selection." },
  ],

  installRequirements: [
    "OpenCode installed.",
    "A project directory (OpenCode walks up to the git worktree discovering skills).",
    "Optional: opencode.json to configure skill permissions.",
  ],

  requiredModifications: [
    "Place the skill under .opencode/skills or .agents/skills.",
    "Optionally add a permission entry in opencode.json if you want to gate access.",
    "Keep frontmatter to recognized fields; unknown fields are ignored.",
  ],

  guideSteps: [
    {
      title: "Create the skill directory",
      detail:
        "Create a folder for the skill under the OpenCode project skills location.",
      code: "mkdir -p .opencode/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Add SKILL.md",
      detail:
        "Create SKILL.md with `name` and `description` frontmatter. The name must match the directory name.",
      code: ".opencode/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "(Optional) Configure permissions",
      detail:
        "Add a skill permission block to opencode.json to allow, deny or prompt for specific skills.",
      code: `{
  "permission": {
    "skill": {
      "*": "allow",
      "experimental-*": "ask"
    }
  }
}`,
      verified: true,
    },
    {
      title: "Verify discovery",
      detail:
        "Run the debug command to confirm OpenCode found the skill and lists its name and description.",
      code: "opencode debug skill",
      verified: true,
    },
    {
      title: "Use the skill",
      detail:
        "The agent sees the skill in its tool description and loads it on demand when the task matches.",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://dev.opencode.ai/docs/skills/",
    "https://opencode.ai/docs/rules/",
  ],

  notes: [
    "OpenCode reads AGENTS.md files from the workspace up toward the home directory; CLAUDE.md is a fallback.",
    "The `~/.agents/skills` and `~/.claude/skills` directories are shared with other Agent Skills tools.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
