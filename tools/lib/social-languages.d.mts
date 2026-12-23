export type Lang = "en" | "ar";
export function languagesOf(brief?: { languages?: unknown }): Lang[];
export function namesOf(langs: readonly Lang[], by?: string): string;
export function fileTag(lang: Lang, langs: readonly Lang[]): string;
export function onlyAsked<T>(w: T, langs: readonly Lang[]): T;
export function lostCaptions(caption: unknown,
  langs: readonly Lang[]): Lang[];
export function filmLanguageFaults(w: unknown,
  langs: readonly Lang[]): string[];
export function strayArabic(w: unknown,
  langs: readonly Lang[]): string[];
export function languagesAsked(text: unknown): Lang[] | undefined;
export function requestedLanguages(said: { form?: readonly Lang[] | undefined;
  chat?: unknown; brief?: unknown; voice?: unknown }): Lang[] | undefined;
