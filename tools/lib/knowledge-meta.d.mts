// Types of the section metadata (tools/lib/knowledge-meta.mjs).
export type Meta = { pack: string; services: string[]; segment: string;
  agents: string[]; channels: string[]; kinds: string[]; use: string };
export type Filter = { service?: string | string[];
  segment?: string | string[]; channel?: string | string[];
  kind?: string | string[] };
export function headingPaths(rows: [number, number, string][]): string[][];
export function useOf(rel: string, segment: string): string;
export function metaOf(o: { pack: string; rel: string; headPath?: string[];
  services?: string[]; segment?: string; agents?: string[] }): Meta;
export function labelOf(meta: Meta, headPath?: string[]): string;
export function passes(meta: Meta, f?: Filter): boolean;
export function filterOf(o?: { service?: string | string[]; kind?: string;
  channel?: string; asset?: string }): Filter;
export function channelOf(text: string): string | undefined;
export function assetOf(text: string): string | undefined;
export function scopeFor(o: { services?: string[]; artifact?: string;
  step?: string }): Filter | undefined;
