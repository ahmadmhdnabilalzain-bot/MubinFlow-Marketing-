// The part of strict-answer.mjs the packages use.

/** The answer's one object where nothing stands beside it, else null. */
export function aloneOf(answer: unknown): Record<string, unknown> | null;

/** `value` trimmed where it is words, else undefined. */
export function saidWords(value: unknown): string | undefined;
