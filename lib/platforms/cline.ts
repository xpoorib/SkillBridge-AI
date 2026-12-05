import type { PlatformModule } from "./types";

/**
 * Cline.
 *
 * Grounded in Cline's official skills documentation.
 */
export const clinePlatform: PlatformModule = {
  id: "cline",
  name: "Cline",
  shortName: "Cline",
  tagline: "The open VS Code agent — .cline/skills",
  description:
    "Cline loads SKILL.md folders from .cline/skills (workspace) or ~/.cline/skills (global), and also reads .claude/skills for compatibility. Skills use progressive disclosure and load on demand; the Skills feature must be enabled.",
  icon: "bot",
  color: "#5b7cfa",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This workspace only",
      paths: [
        ".cline/skills/<skill-name>/SKILL.md",
        ".clinerules/skills/<skill-name>/SKILL.md",
        ".claude/skills/<skill-name>/SKILL.md",
      ],
    },
    {
      scope: "user",
      label: "Global on this machine",
      paths: ["~/.cline/skills/<skill-name>/SKILL.md"],
    },
  ],

  activation:
    "Cline sees each skill's name and description and activates it when your request matches. You can also invoke a skill explicitly with a slash command from the chat input.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts & docs", supported: true },
    { feature: "Progressive disclosure", supported: true },
    { feature: "Slash-command invocation (/name)", supported: true },
    { feature: "Rules (.clinerules, .cline/rules)", supported: true },
    { feature: "Skills enabled by default", supported: false, note: "The Skills feature must be enabled in Settings → Features." },
  ],

  installRequirements: [
    "Cline 3.48 or newer.",
    "Enable the Skills feature in Settings → Features (the Skills tab appears in the rules panel).",
    "A workspace folder (VS Code / Desktop / CLI) for workspace-scoped skills.",
  ],

  requiredModifications: [
    "Enable the Skills feature before skills are discovered.",
    "The skill `name` must match the directory name exactly (lowercase, kebab-case).",
    "Keep SKILL.md under ~5,000 tokens; split detail into a docs/ directory.",
  ],

  guideSteps: [
    {
      title: "Enable the Skills feature",
      detail:
        "Open Cline Settings → Features and turn on 'Enable Skills'. The Skills tab appears in the rules and workflows panel.",
      verified: true,
    },
    {
      title: "Create the skill directory",
      detail:
        "Create a folder for the skill under the workspace skills location.",
      code: "mkdir -p .cline/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Add SKILL.md",
      detail:
        "Create SKILL.md with `name` and `description` frontmatter. The name must match the directory exactly.",
      code: ".cline/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "Add optional docs/scripts",
      detail: "Add supporting files in docs/, templates/ or scripts/ and reference them from SKILL.md.",
      verified: true,
    },
    {
      title: "Invoke and verify",
      detail:
        "Open the Skills tab to toggle the skill, then invoke it with a slash command or a request that matches the description.",
      code: "/your-skill-name",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://docs.cline.bot/customization/skills",
    "https://cline.bot/blog/cline-3-48-0-skills-and-websearch-make-cline-smarter",
  ],

  notes: [
    "When a global and project skill share a name, the global skill takes precedence.",
    "Cline also reads cross-tool global instructions from ~/.agents/AGENTS.md.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
