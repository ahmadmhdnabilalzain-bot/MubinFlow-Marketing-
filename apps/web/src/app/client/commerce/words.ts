// The screen's words, from the client Arabic store (LEDGER 4me).
import { clientLine } from "../../../../../../org/client-arabic/lines";
import type { Locale } from "../../../i18n/config";

export const wordsFor = (locale: Locale) =>
  (key: string, vars: Record<string, string> = {}): string =>
    clientLine(`commerce-owner.${key}`, vars)[locale];
export type Say = ReturnType<typeof wordsFor>;
