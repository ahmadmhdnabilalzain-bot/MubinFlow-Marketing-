// Types of the knowledge search (tools/lib/knowledge-search.mjs).
export function stem(word: string): string;
export function words(text: string): string[];
export function terms(text: string): string[];
export function queryTerms(query: string): Map<string, number>;
export function synonymsOf(word: string): string[];
export function hashOf(text: string): string;
export function indexHash(text: string): string;
export type Heading = { line: number; level: number; heading: string };
export function headingsOf(text: string): Heading[];
export type Section = { start: number; level: number; heading: string;
  end: number };
export function sectionsOf(text: string, headings?: Heading[]): Section[];
export function tagsOf(text: string, n?: number): string[];
export type FileEntry = { hash: string; tags: string[];
  sections: [number, number, string][] };
export function fileEntry(text: string): FileEntry;
export type Doc = { heading: string; tags: string[]; path: string;
  text: string; label?: string };
export class Bm25<D extends Doc> {
  constructor(docs: D[]);
  idf(word: string): number;
  search(query: string, limit?: number, keep?: (d: D) => boolean):
    { doc: D; score: number }[];
}
