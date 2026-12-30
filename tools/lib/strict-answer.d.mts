// The part of strict-answer.mjs the packages use.

/** The answer's one object where nothing stands beside it, else null. */
export function aloneOf(answer: unknown): Record<string, unknown> | null;

export function aloneSaid(answer: unknown): Record<string, unknown>;

export function unlabelled(text: unknown): string;

/** `value` trimmed where it is words, else undefined. */
export function saidWords(value: unknown): string | undefined;

export function madeOf(answer: unknown): Record<string, unknown> | null;
