// The words of the client's side of a content order, from the `social`
// group of the client Arabic store (org/client-arabic/), in the
// reader's language. Until the group has its gate record (4me) the
// reader gets the English.
import { marketingClientLine } from "@payroll/contract";
import type { Locale } from "../i18n/config";

const UI = ["title", "captionEn", "captionAr", "approve", "change", "hint",
  "send", "standIn", "waiting", "approved", "revising", "held", "open",
  "done", "noPicture"] as const;
const KINDS = ["piece", "notice"] as const;

const read = (group: string, keys: readonly string[], lang: Locale,
  vars: Record<string, string> = {}): Record<string, string> =>
  Object.fromEntries(keys.map((k) =>
    [k, marketingClientLine(`social.${group}.${k}`, vars)[lang]]));

/** Every `ui` line in the reader's language, `{day}` filled. */
export const uiWords = (lang: Locale, day = ""): Record<string, string> =>
  read("ui", UI, lang, { day });

/** The labels of the thread kinds this order adds. */
export const kindWords = (lang: Locale): Record<string, string> =>
  read("labels", KINDS, lang);
