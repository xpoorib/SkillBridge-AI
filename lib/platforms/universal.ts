import type { PlatformModule } from "./types";

/**
 * Universal / other compatible AI platforms.
 *
 * The Agent Skills standard's `.agents/skills` directory is the closest thing
 * to a neutral cross-tool location: GitHub Copilot, Cursor, Codex, Gemini CLI
 * and OpenCode all read it. Many other agent tools follow the AGENTS.md
 * convention. This module represents that portable bridge, not a single
 * product.
 */
export const universalPlatform: PlatformModule = {
  id: "universal",
  name: "Universal (.agents / AGENTS.md)",
  shortName: "Universal",
  tagline: "Portable bridge for other compatible agents",
  description:
    "A portable installation that works across many Agent Skills–compatible tools: place the skill in .agents/skills (or ~/.agents/skills) and provide AGENTS.md guidance. This is the best default for 'other compatible AI platforms' that follow the open standard.",
  icon: "boxes",
  color: "#64748b",

  supportsSkillFormat: true,
  supportsScripts: true,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "This repository only",
      paths: [".agents/skills/<skill-name>/SKILL.md"],
    },
    {
      scope: "user",
      label: "All your projects",
      paths: ["~/.agents/skills/<skill-name>/SKILL.md"],
    },
  ],

  activation:
    "Any Agent Skills–compatible agent lists the skill's name and description and loads the full SKILL.md when a task matches. AGENTS.md guidance can point the agent at the skill.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled scripts & resources", supported: true, note: "Depends on the host agent's tooling." },
    { feature: "Progressive disclosure", supported: true },
    { feature: "AGENTS.md cross-tool instructions", supported: true },
    { feature: "Read by Copilot, Cursor, Codex, Gemini CLI, OpenCode", supported: true },
    { feature: "Read by Claude Code natively", supported: false, note: "Claude Code reads .claude/skills, not .agents/skills — symlink it if needed." },
  ],

  installRequirements: [
    "An agent that implements the Agent Skills standard (SKILL.md).",
    "Optionally an AGENTS.md file for cross-tool project guidance.",
  ],

  requiredModifications: [
    "Place the skill in .agents/skills to maximize cross-tool coverage.",
    "If you also use Claude Code, symlink the skill into .claude/skills.",
    "Add an AGENTS.md note describing the skill and when to use it.",
  ],

  guideSteps: [
    {
      title: "Create the neutral skills directory",
      detail:
        "Create the skill folder under the cross-tool .agents/skills location so the widest range of agents can read it.",
      code: "mkdir -p .agents/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Add SKILL.md",
      detail:
        "Create SKILL.md with `name` and `description` frontmatter and your instructions.",
      code: ".agents/skills/your-skill-name/SKILL.md",
      verified: true,
    },
    {
      title: "Add AGENTS.md guidance",
      detail:
        "Add an AGENTS.md at the project root describing the skill and when the agent should use it.",
      verified: true,
    },
    {
      title: "(Optional) Expose to Claude Code",
      detail:
        "Symlink the skill into Claude Code's directory so Claude Code can also read it from the neutral location.",
      code: "ln -s ../../.agents/skills/your-skill-name .claude/skills/your-skill-name",
      verified: true,
    },
    {
      title: "Verify in your agent",
      detail:
        "Start a session in your agent and confirm the skill appears in its available-skills list, then trigger it with a matching request.",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://agentskills.io/specification",
    "https://github.com/agentskills/agentskills",
  ],

  notes: [
    "No single directory reaches every tool; .agents/skills is the widest common denominator.",
    "Treat this as a portable default, then add platform-specific modules for tools that need their own paths.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
