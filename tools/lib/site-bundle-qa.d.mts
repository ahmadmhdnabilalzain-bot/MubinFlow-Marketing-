// Types of tools/lib/site-bundle-qa.mjs, for the app's delivery.
import type { SiteFile } from "./site-handover.mjs";

export function bundleQaFaults(files: readonly SiteFile[], o?: {
  qa?: (file: string, d: { handlers: string[] }) => Promise<string[]>;
  handlers?: string[] }): Promise<string[]>;
