import type { PlatformModule } from "./types";

/**
 * Google Gemini CLI.
 *
 * Grounded in the official Gemini CLI "Creating Agent Skills" documentation.
 */
export const geminiPlatform: PlatformModule = {
  id: "gemini",
  name: "Google Gemini CLI",
  shortName: "Gemini",
  tagline: "Google's CLI agent — .gemini/skills or the .agents/skills alias",
  description:
    "Gemini CLI discovers SKILL.md files from .gemini/skills (or the cross-tool .agents/skills alias) for workspace scope and ~/.gemini/skills (or ~/.agents/skills) for user scope. Activation triggers a consent prompt and it can execute bundled scripts.",
  icon: "sparkles",
  color: "#4285f4",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This workspace only",
      paths: [".gemini/skills/<skill-name>/SKILL.md", ".agents/skills/<skill-name>/SKILL.md"],
    },
    {
      scope: "user",
      label: "All your projects",
      paths: ["~/.gemini/skills/<skill-name>/SKILL.md", "~/.agents/skills/<skill-name>/SKILL.md"],
    },
  ],

  activation:
    "Gemini matches a request against the skill's description, then asks for consent to activate. You can list and reload skills with /skills.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts", supported: true },
    { feature: "References & assets", supported: true },
    { feature: "Progressive disclosure", supported: true },
    { feature: ".agents/skills alias for cross-tool sharing", supported: true },
    { feature: "Skills nested more than one directory deep", supported: false, note: "SKILL.md must be at the skills root or one level down." },
    { feature: "lowercase filename (skill.md)", supported: false, note: "The filename must be exactly SKILL.md." },
  ],

  installRequirements: [
    "Gemini CLI installed and a workspace marked as trusted for workspace-scoped skills.",
    "No extra configuration for user-scope skills (~/.gemini/skills).",
    "For shared/remote skills: gemini skills install <url-or-path>.",
  ],

  requiredModifications: [
    "The description must be a single-line string; include all 'when to use' triggers there.",
    "Keep the skill one directory level deep — files nested deeper are not discovered.",
    "The filename must be exactly SKILL.md (capitalization matters on case-sensitive filesystems).",
  ],

  guideSteps: [
    {
      title: "Create the skill directory",
      detail:
        "Create a directory for your skill under the Gemini workspace skills folder.",
      code: "mkdir -p .gemini/skills/your-skill-name/scripts",
      verified: true,
    },
    {
      title: "Add SKILL.md",
      detail:
        "Create SKILL.md with `name` and `description` frontmatter. The description is the primary trigger Gemini matches against.",
      code: ".gemini/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "Add optional resources",
      detail: "Add scripts/, references/ and assets/ as needed and reference them from SKILL.md.",
      verified: true,
    },
    {
      title: "Confirm discovery",
      detail:
        "In an interactive session, run /skills list. If you added the skill during a session, run /skills reload (the user must run this in the interactive CLI).",
      code: "/skills list",
      verified: true,
    },
    {
      title: "Trigger and approve",
      detail:
        "Start a new session and ask a request matching the description. Gemini asks for consent to activate; approve and confirm the skill runs.",
      code: "/skills reload   # after adding a skill mid-session",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/creating-skills.md",
    "https://geminicli.com/docs/cli/creating-skills/",
  ],

  notes: [
    "Workspace skills under .gemini/skills/ only load when the workspace is marked trusted (run /trust).",
    "The .agents/skills alias is compatible with other Agent Skills tools.",
    "Unpaid-tier and Google One users were migrated to Antigravity CLI in June 2026.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
