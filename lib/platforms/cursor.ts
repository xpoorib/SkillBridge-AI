import type { PlatformModule } from "./types";

/**
 * Cursor.
 *
 * Grounded in the official Cursor "Agent Skills" documentation.
 */
export const cursorPlatform: PlatformModule = {
  id: "cursor",
  name: "Cursor",
  shortName: "Cursor",
  tagline: "The AI code editor — .cursor/skills or .agents/skills",
  description:
    "Cursor auto-discovers SKILL.md folders from .agents/skills and .cursor/skills (project scope) and the ~ equivalents (user scope). It also reads .claude/skills and .codex/skills for compatibility. Skills are invoked with a slash command.",
  icon: "cursor",
  color: "#f5334c",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This project only",
      paths: [
        ".agents/skills/<skill-name>/SKILL.md",
        ".cursor/skills/<skill-name>/SKILL.md",
      ],
    },
    {
      scope: "user",
      label: "Global on this machine",
      paths: [
        "~/.agents/skills/<skill-name>/SKILL.md",
        "~/.cursor/skills/<skill-name>/SKILL.md",
      ],
    },
  ],

  activation:
    "Cursor presents available skills to the Agent and loads the one matching the task. You can also invoke a skill explicitly by typing /<skill-name> in Agent chat.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts & references", supported: true },
    { feature: "Progressive disclosure", supported: true },
    { feature: "Slash-command invocation (/name)", supported: true },
    { feature: "Skill scoping via `paths` frontmatter", supported: true },
    { feature: "Nested skills in monorepos", supported: true, note: "A .cursor/skills folder inside a subdirectory scopes the skill to that directory." },
    { feature: "Legacy .cursorrules as the mechanism", supported: false, note: ".cursorrules is legacy and being deprecated — use .mdc rules + skills." },
  ],

  installRequirements: [
    "The Cursor editor.",
    "For .claude/skills or .codex/skills compatibility: the 'Include third-party plugins, skills, and other configs' setting may need to be on.",
    "To use ~/.cursor/skills with Cloud Agents: enable 'Sync Skills for Cloud Agents'.",
  ],

  requiredModifications: [
    "Place the skill in .cursor/skills or .agents/skills — do not rely on .cursorrules alone.",
    "Optionally add a .cursor/rules/*.mdc rule that tells the agent to use the skill.",
    "You may set a `paths` field to scope the skill to matching files.",
  ],

  guideSteps: [
    {
      title: "Create the skill directory",
      detail:
        "Create a folder for the skill under the Cursor project skills location. The folder containing SKILL.md defines the skill's identity.",
      code: "mkdir -p .cursor/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Add SKILL.md",
      detail:
        "Create SKILL.md with `name` and `description` frontmatter. The name must match the directory name.",
      code: ".cursor/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "(Optional) Add a routing rule",
      detail:
        "Add a .mdc rule in .cursor/rules that points the agent at your skills so it knows when to load them.",
      code: ".cursor/rules/agent-skills.mdc",
      verified: true,
    },
    {
      title: "Verify discovery",
      detail:
        "Open Customize → Skills to see discovered skills. The agent should list the skill when relevant.",
      verified: true,
    },
    {
      title: "Invoke and verify",
      detail:
        "Type / followed by the skill name in Agent chat, or run a task that matches the description.",
      code: "/your-skill-name",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://cursor.com/docs/context/skills",
    "https://cursor.com/help/customization/skills",
  ],

  notes: [
    "User-level ~/.agents/skills and unsynced local skills are not copied to Cloud Agents or remote SSH sessions.",
    "Cursor reads AGENTS.md and CLAUDE.md in addition to its own rules and skills.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
