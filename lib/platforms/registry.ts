/**
 * Platform registry.
 *
 * The single source of truth for which platforms SkillBridge supports. Adding
 * a new platform is a one-line change here plus a new module file — the
 * analysis, compatibility, converter, guide and export layers all read from
 * this registry, so no other code needs to change.
 */

import type { PlatformModule } from "./types";
import { chatgptPlatform } from "./chatgpt";
import { claudePlatform } from "./claude";
import { geminiPlatform } from "./gemini";
import { cursorPlatform } from "./cursor";
import { copilotPlatform } from "./copilot";
import { windsurfPlatform } from "./windsurf";
import { clinePlatform } from "./cline";
import { opencodePlatform } from "./opencode";
import { universalPlatform } from "./universal";

export const PLATFORMS: PlatformModule[] = [
  chatgptPlatform,
  claudePlatform,
  geminiPlatform,
  cursorPlatform,
  copilotPlatform,
  windsurfPlatform,
  clinePlatform,
  opencodePlatform,
  universalPlatform,
];

export const PLATFORM_BY_ID: Record<string, PlatformModule> = Object.fromEntries(
  PLATFORMS.map((p) => [p.id, p]),
);

export function getPlatform(id: string): PlatformModule | undefined {
  return PLATFORM_BY_ID[id];
}

export type { PlatformModule } from "./types";
