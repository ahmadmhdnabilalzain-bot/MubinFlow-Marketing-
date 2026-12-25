// How long a person's words may be, one place for the browser, the web
// server and the client API (LEDGER 4za, 5dp). There is one high guard
// for every field. Words are never cut: past it the person is told and
// nothing is recorded. Free of imports so a browser bundle can use it.

/** The one high guard on a person's words. */
export const CLIENT_WORDS_MAX = 100_000;

/** Length as the record holds it: a browser sends CR LF. */
export const wordsLength = (words: string): number =>
  words.replace(/\r\n/g, "\n").trim().length;

export const tooLong = (words: string): boolean =>
  wordsLength(words) > CLIENT_WORDS_MAX;
