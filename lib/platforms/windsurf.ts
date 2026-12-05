import type { PlatformModule } from "./types";

/**
 * Windsurf (Cascade agent).
 *
 * Grounded in Windsurf's official Cascade skills documentation. Note the
 * June 2026 rebrand to "Devin Desktop" — current builds prefer .devin/ paths
 * with .windsurf/ kept as a fallback.
 */
export const windsurfPlatform: PlatformModule = {
  id: "windsurf",
  name: "Windsurf",
  shortName: "Windsurf",
  tagline: "Cascade agent — .windsurf/skills, with .devin/ as current",
  description:
    "Windsurf discovers SKILL.md folders from ~/.codeium/windsurf/skills (user) and .windsurf/skills (project), and from .agents/skills. Skills use progressive disclosure, but automatic invocation is unreliable — explicit @skill-name references are recommended.",
  icon: "wind",
  color: "#7c5cff",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This workspace only",
      paths: [
        ".windsurf/skills/<skill-name>/SKILL.md",
        ".devin/skills/<skill-name>/SKILL.md",
        ".agents/skills/<skill-name>/SKILL.md",
      ],
    },
    {
      scope: "user",
      label: "Global on this machine",
      paths: [
        "~/.codeium/windsurf/skills/<skill-name>/SKILL.md",
        "~/.config/devin/skills/<skill-name>/SKILL.md",
        "~/.agents/skills/<skill-name>/SKILL.md",
      ],
    },
  ],

  activation:
    "Windsurf matches a request to a skill's description, but automatic invocation is unreliable. Use an explicit @skill-name reference, or /<skill-name>, to guarantee the skill loads.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts & resources", supported: true },
    { feature: "Progressive disclosure", supported: true },
    { feature: "@-mention / slash invocation", supported: true },
    { feature: "Rules (.windsurfrules, .devin/rules, AGENTS.md)", supported: true },
    { feature: "Workflows (.windsurf/workflows)", supported: true },
    { feature: "Reliable automatic skill invocation", supported: false, note: "Official guidance is to invoke skills explicitly for reliability." },
  ],

  installRequirements: [
    "The Windsurf editor (now branded Devin Desktop after the June 2026 rebrand).",
    "Rules have character budgets: global rules ~6,000 chars, each workspace rule ~12,000 chars.",
  ],

  requiredModifications: [
    "Place the skill under .windsurf/skills (or the current .devin/skills).",
    "Write the description starting with 'Use when...' and in third person.",
    "Prefer explicit @skill-name invocation over relying on automatic matching.",
  ],

  guideSteps: [
    {
      title: "Create the skill directory",
      detail:
        "Create a folder for the skill under the Windsurf project skills location.",
      code: "mkdir -p .windsurf/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Add SKILL.md",
      detail:
        "Create SKILL.md with `name` and `description` frontmatter. Start the description with 'Use when...'.",
      code: ".windsurf/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "Add optional resources",
      detail: "Place supporting files alongside SKILL.md; they become available when the skill is invoked.",
      verified: true,
    },
    {
      title: "Invoke explicitly",
      detail:
        "Because automatic invocation is unreliable, reference the skill explicitly when you need it to load.",
      code: "@your-skill-name  do the task",
      verified: true,
    },
    {
      title: "Verify",
      detail:
        "Confirm Cascade follows the skill instructions when the @-mention is used. Test the same request with and without the reference.",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://docs.windsurf.com/windsurf/cascade/skills",
    "https://skillwright.app/blog/windsurf-rules-guide",
  ],

  notes: [
    "Legacy .windsurfrules and .windsurf/rules/*.md are still read for backward compatibility.",
    "Windsurf was rebranded to Devin Desktop on 2 June 2026; .devin/ is the current preferred path.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
