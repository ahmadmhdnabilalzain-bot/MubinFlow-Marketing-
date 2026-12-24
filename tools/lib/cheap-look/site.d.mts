// Types of tools/lib/cheap-look/site.mjs, for the app's delivery.
import type { SiteFile } from "../site-handover.mjs";

export function siteLook(files: readonly SiteFile[], o?: {
  look?: unknown;
  ask?: (r: object) => Promise<{ text: string; costUsd?: number }>;
  model?: string }): Promise<string[]>;
export function clearLook(files: readonly SiteFile[]): unknown;
