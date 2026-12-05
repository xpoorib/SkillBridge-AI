import type { PlatformModule } from "./types";

/**
 * ChatGPT (OpenAI).
 *
 * Grounded in OpenAI's own skills documentation. ChatGPT has no local
 * filesystem skill directory; a SKILL.md is uploaded in-app or pasted into a
 * Project's instructions. Native Skills are available to eligible plans.
 */
export const chatgptPlatform: PlatformModule = {
  id: "chatgpt",
  name: "ChatGPT",
  shortName: "ChatGPT",
  tagline: "OpenAI's chat — upload skills or paste into a Project",
  description:
    "ChatGPT can use a SKILL.md either through the native Skills feature (eligible Business, Enterprise, Healthcare and Edu plans) or by pasting the skill content into a ChatGPT Project's instructions, which works on every plan.",
  icon: "messageSquare",
  color: "#10a37f",

  supportsSkillFormat: true,
  supportsScripts: false,
  supportsProgressiveDisclosure: true,

  locations: [
    {
      scope: "project",
      label: "In-app: Plugins → Skills (upload)",
      paths: ["ChatGPT sidebar → Plugins → Skills tab → Upload from your computer"],
    },
    {
      scope: "project",
      label: "In-app: ChatGPT Project instructions",
      paths: [
        "ChatGPT sidebar → Projects → New Project → Project settings → instructions field",
      ],
    },
  ],

  activation:
    "ChatGPT uses a skill automatically when your request matches its description, or you can force it by @-mentioning the skill name in the chat.",

  features: [
    { feature: "Skill metadata (name + description)", supported: true },
    { feature: "SKILL.md instruction body", supported: true },
    { feature: "Bundled reference files", supported: true, note: "Uploaded alongside the skill." },
    { feature: "Progressive discovery via description", supported: true },
    { feature: "@-mention explicit activation", supported: true },
    { feature: "ChatGPT Project instructions", supported: true, note: "All plans." },
    { feature: "Bundled script execution", supported: false, note: "Standard Chat does not currently run scripts bundled with skills." },
    { feature: "Filesystem-based skill directory", supported: false, note: "ChatGPT has no local skill directory." },
    { feature: "CLI slash commands", supported: false },
    { feature: "allowed-tools pre-approval", supported: false, note: "Not a documented ChatGPT skill feature." },
  ],

  installRequirements: [
    "A ChatGPT account. Native Skills require a Business, Enterprise, Healthcare or Edu plan and may be gated by workspace settings.",
    "For scripts or long skills: a ChatGPT Project (available on all plans) is the recommended destination.",
    "Workspace owners may need to enable skills / uploading in workspace settings.",
  ],

  requiredModifications: [
    "If you plan to use Custom Instructions, note the 1,500-character limit per field — use a Project for longer skills.",
    "Remove or rephrase script-execution steps when the destination cannot run scripts.",
    "Write the description in trigger language (situations and phrases a real user would type) so ChatGPT matches it reliably.",
  ],

  guideSteps: [
    {
      title: "Check your plan supports Skills",
      detail:
        "Native skill upload is available to eligible Business, Enterprise, Healthcare and Edu accounts. If skills are unavailable, use a ChatGPT Project instead (works on every plan).",
      verified: true,
    },
    {
      title: "Upload the SKILL.md (native Skills)",
      detail:
        "In the ChatGPT sidebar, open Plugins, go to the Skills tab, select Create → Upload from your computer, and choose your SKILL.md file.",
      code: "# no command — done in the ChatGPT UI",
      verified: true,
    },
    {
      title: "Or paste into a Project (all plans)",
      detail:
        "Create a ChatGPT Project, open Project settings, and paste the skill content into the instructions field. Projects accept much more content than Custom Instructions.",
      verified: true,
    },
    {
      title: "Start a new conversation",
      detail:
        "Skills are not applied retroactively. Begin a fresh chat after uploading or saving so the skill takes effect.",
      verified: true,
    },
    {
      title: "Activate and verify",
      detail:
        "Give a request that matches the skill's description, or @-mention the skill name. Confirm ChatGPT follows the instructions you intended.",
      code: "@your-skill-name  do the thing this skill describes",
      verified: true,
    },
  ],

  sourceUrls: [
    "https://openai.com/academy/skills/",
    "https://help.openai.com/en/articles/12512198",
  ],

  notes: [
    "Custom GPTs are being retired (December 2026); their instructions are migrating into skills.",
    "ChatGPT does not expose a local directory where a skill file can be dropped — installation is in-app.",
    "Custom Instructions apply to every new conversation globally and have a 1,500-character limit per field.",
  ],

  verification: "verified",
  lastChecked: "2026-12",
};
