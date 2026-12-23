// Types of tools/lib/site-handover.mjs, for the app that hands a site
// over once the client has named the domain.
export type SiteFile = { path: string; bytes: Uint8Array };
export type Handover = { ok: boolean; files: SiteFile[];
  problems: string[];
  /** True when what the client wrote is not a domain name. */
  badDomain?: boolean;
  /** What the layer wrote; null when the domain was not a domain name. */
  did: { files: string[]; pages: string[]; renamed: unknown[] } | null };

export function originOfDomain(domain: unknown): string | null;
export function addressOf(rel: string): string;
export function handoverSite(i: { files: readonly SiteFile[];
  domain: string; hero?: string; now?: string }): Handover;
export const HANDOVER_FILES: readonly string[];
export function handoverMissing(names: readonly string[]): string[];
