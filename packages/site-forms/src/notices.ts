// What the visitor is told, in each language. Plain words: no code, no
// provider name, nothing from the enquiry.
import { clientLine } from "../../../org/client-arabic/lines";
import type { Lang } from "./spec";

export type Notice = "received" | "no-consent" | "invalid" | "spam"
  | "held" | "wrong-form" | "card";

const KEY: Record<Notice, string> = {
  received: "received", "no-consent": "noConsent", invalid: "invalid",
  spam: "spam", held: "held", "wrong-form": "wrongForm", card: "card",
};

export const notice = (n: Notice, lang: Lang): string =>
  clientLine(`site-forms.${KEY[n]}`)[lang];
