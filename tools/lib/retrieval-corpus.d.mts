// Types of the retrieval corpus (tools/lib/retrieval-corpus.mjs).
import type { Meta } from './knowledge-meta.mjs';
export type CorpusDoc = { id: string; path: string; pack: string;
  rel: string; heading: string; headPath: string[]; tags: string[];
  text: string; start: number; end: number; meta: Meta; label: string;
  esha: string; ctx: string };
export function embedText(d: { ctx: string; text: string }): string;
export function sectionId(file: string, headPath: string[],
  seen: Map<string, number>): string;
export function loadCorpus(root?: string): CorpusDoc[];
export function corpusLookup(root?: string): Map<string, CorpusDoc>;
