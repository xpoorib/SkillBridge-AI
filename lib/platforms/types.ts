/**
 * Platform module contract.
 *
 * Each supported AI platform is described by a self-contained module that
 * encodes *verified* facts from official documentation. SkillBridge never
 * invents an installation path or command — every guide step is tagged with a
 * `verified` flag and the module carries its source URLs so the user can confirm
 * the claim against the official docs.
 *
 * Adding a new platform is just: create a module object and register it.
 */

export interface Location {
  /** Which scope the path applies to. */
  scope: "project" | "user";
  /** Human label for the scope, e.g. "This project only" / "All your projects". */
  label: string;
  /** One or more directory paths, written exactly as the platform documents them. */
  paths: string[];
}

export interface FeatureFlag {
  feature: string;
  supported: boolean;
  note?: string;
}

export interface GuideStep {
  title: string;
  detail: string;
  /** Optional code snippet / command the user can copy. */
  code?: string;
  /** true = confirmed against official docs; false = inferred / assumption. */
  verified: boolean;
}

export type VerificationLevel = "verified" | "partial" | "assumption";

export interface PlatformModule {
  id: string;
  name: string;
  /** Short label used in compact UI. */
  shortName: string;
  tagline: string;
  description: string;

  /** Icon key resolved by the UI layer to a Lucide icon. */
  icon: string;
  /** Accent color (hex) used for badges and accents. */
  color: string;

  /** Does the platform load SKILL.md natively (Agent Skills standard)? */
  supportsSkillFormat: boolean;
  /** Can the platform execute scripts bundled with the skill? */
  supportsScripts: boolean;
  /** Does it use progressive disclosure (metadata → body → resources)? */
  supportsProgressiveDisclosure: boolean;

  /** Where the skill should be placed for project vs user scope. */
  locations: Location[];

  /** How the skill is triggered / activated. */
  activation: string;

  features: FeatureFlag[];
  installRequirements: string[];
  /** Changes the user may need to make to the skill before installing. */
  requiredModifications: string[];

  /** Step-by-step installation guide. */
  guideSteps: GuideStep[];

  /** Official documentation URLs that ground this module. */
  sourceUrls: string[];

  /** Anything the user should be aware of. */
  notes: string[];

  /** Overall confidence in this module's accuracy. */
  verification: VerificationLevel;
  /** When this module was last checked against the docs. */
  lastChecked: string;
}
