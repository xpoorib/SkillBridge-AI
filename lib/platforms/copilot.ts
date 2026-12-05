import type { PlatformModule } from "./types";

/**
 * GitHub Copilot.
 *
 * Grounded in GitHub's official Copilot "Agent skills" documentation.
 */
export const copilotPlatform: PlatformModule = {
  id: "copilot",
  name: "GitHub Copilot",
  shortName: "Copilot",
  tagline: "GitHub's pair programmer — .github/skills or .agents/skills",
  description:
    "Copilot reads SKILL.md folders from .github/skills, .claude/skills or .agents/skills for project scope, and ~/.copilot/skills or ~/.agents/skills for personal scope. Skills work across the Copilot app, CLI, cloud agent, code review and agent mode.",
  icon: "github",
  color: "#24292e",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This repository only",
      paths: [
        ".github/skills/<skill-name>/SKILL.md",
        ".claude/skills/<skill-name>/SKILL.md",
        ".agents/skills/<skill-name>/SKILL.md",
      ],
    },
    {
      scope: "user",
      label: "Personal, across projects",
      paths: [
        "~/.copilot/skills/<skill-name>/SKILL.md",
        "~/.agents/skills/<skill-name>/SKILL.md",
      ],
    },
  ],

  activation:
    "Copilot decides when to use a skill based on your prompt and the skill's description. To force it, include the skill name preceded by a forward slash. In the CLI, /skills reload and /skills get manage skills.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts & examples", supported: true },
    { feature: "Progressive disclosure", supported: true },
    { feature: "allowed-tools pre-approval", supported: true, note: "Frontmatter field supported by Copilot." },
    { feature: "Custom instructions (.github/copilot-instructions.md)", supported: true },
    { feature: "Modular path-scoped instructions (.instructions.md)", supported: true },
    { feature: "Copilot in Eclipse / Xcode", supported: false, note: "Agent skills are supported in VS Code, Visual Studio, JetBrains, GitHub.com and the CLI." },
  ],

  installRequirements: [
    "A GitHub Copilot subscription (Copilot CLI or agent mode in an IDE).",
    "For cloud agent usage, skills must be committed to the repository (project scope).",
    "Optional: the GitHub CLI (`gh skill`) to preview and install skills from repos.",
  ],

  requiredModifications: [
    "The skill directory name should be lowercase with hyphens, and match the skill `name`.",
    "The file must be named exactly SKILL.md.",
    "Optionally add allowed-tools frontmatter to pre-approve tools.",
  ],

  guideSteps: [
    {
      title: "Create the project skills directory",
      detail:
        "Create a directory for your skill under the project skills location in your repository.",
      code: "mkdir -p .github/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Add SKILL.md",
      detail:
        "Create SKILL.md with `name` (lowercase, hyphenated) and `description` frontmatter, followed by the instructions.",
      code: ".github/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "Add optional resources",
      detail:
        "Add scripts, examples or other files in the skill directory; Copilot makes them available when the skill is invoked.",
      verified: true,
    },
    {
      title: "Reload skills (CLI)",
      detail:
        "If you added a skill during an active CLI session, reload so it is picked up without restarting.",
      code: "/skills reload",
      verified: true,
    },
    {
      title: "Verify and invoke",
      detail:
        "Check the skill is loaded, then mention the skill name with a leading slash in your prompt to use it explicitly.",
      code: "/skills get your-skill-name\n# then in your prompt: /your-skill-name <task>",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://docs.github.com/en/copilot/concepts/customizations/agent-skills",
    "https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills",
  ],

  notes: [
    "Copilot also reads AGENTS.md, CLAUDE.md and GEMINI.md as agent instructions.",
    "Always inspect a downloaded skill with `gh skill preview` before installing — skills are not verified by GitHub.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
