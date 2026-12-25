// How long a client's words may be, one place for the browser, the web
// server and the client API (LEDGER 4za). Words are never cut: past a
// limit the person is told and nothing is recorded. Free of imports so
// a browser bundle can use it.

/** The one high guard on a client's words: a real body guard, far past
 * what a person types, so it only stops abuse. */
export const CLIENT_WORDS_MAX = 20_000;

/** Where a record behind a form holds less than that guard, the record
 * ceiling (the data contract's) is the limit, and it is told. */
export const WORDS_MAX = {
  /** A chat message: kept whole over several turns. */
  chat: CLIENT_WORDS_MAX,
  /** A change to a finished piece or document. */
  change: 2000,
  /** A help ticket or a support message. */
  support: 2000,
  /** What happened, as the comment watch counts it. */
  cause: 500,
  /** What the client says about the concepts. */
  concept: 600,
  /** The set-up notes and answers, all together. */
  setupNotes: 5000,
  /** A note on a website document (its filing tool keeps 280). */
  docNote: 280,
  /** A video script sent back (LEDGER 4xa). */
  script: 4000,
  /** A staff reply or draft to a client. */
  reply: 1200,
} as const;

export type WordsKind = keyof typeof WORDS_MAX | "other";

export const wordsMax = (kind: WordsKind): number =>
  kind === "other" ? CLIENT_WORDS_MAX : WORDS_MAX[kind];

/** Length as the record holds it: a browser sends CR LF. */
export const wordsLength = (words: string): number =>
  words.replace(/\r\n/g, "\n").trim().length;

export const tooLong = (words: string, kind: WordsKind): boolean =>
  wordsLength(words) > wordsMax(kind);
