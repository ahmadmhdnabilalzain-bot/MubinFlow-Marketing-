import type { Section } from
  "../../packages/runner/src/knowledge";

export const READER_MODEL: string;
export function meaningFind(query: string, o: {
  docs: Section[]; bm: unknown; keep: (d: Section) => boolean;
  kit: unknown; cache: Map<string, number> },
  ask: (system: string, prompt: string) => Promise<string>):
  Promise<{ doc: Section }[]>;

export const PICK_SYSTEM: string;
export function arrayIn(reply: string): number[];
export function indexLines(docs: { text: string; path: string;
  heading: string; headPath: string[] }[], chars?: number): string;
