export type Wish = { id: string; say: string; words: string; at: string;
  piece: string; order: string; service: string; ban?: string[];
  apart?: string[]; languages?: string[]; removedAt?: string;
  replacedBy?: string };
export type Fact = { id: string; say: string; words: string; at: string;
  confirmed: boolean; removedAt?: string };
export type Book = { version: 1; wishes: Wish[]; facts: Fact[] };
type Records = { get<T>(c: string, k: string): Promise<T | undefined>;
  put(c: string, k: string, v: unknown): Promise<void> };
export function readBook(records: Records, client: string): Promise<Book>;
export function liveWishes(book: Book): Wish[];
export function liveFacts(book: Book): Fact[];
export function removeLine(records: Records, client: string, id: string,
  at: string): Promise<boolean>;
export function confirmFact(records: Records, client: string, id: string,
  at: string): Promise<boolean>;
