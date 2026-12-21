// The words the five controls speak, in English and in Arabic (UAE).
// Each is read out by a screen reader, so none relies on a picture.
import { clientLine } from "../../../../../org/client-arabic/lines";
export type Lang = "en" | "ar";

export interface Copy {
  holdHint: (seconds: number) => string;
  holdDone: string;
  holdCancel: string;
  slideHint: string;
  slideDone: string;
  switchOn: string;
  switchOff: string;
  scrubHint: string;
}

const say = (k: string, l: Lang, vars = {}): string =>
  clientLine(`fx-tactile.${k}`, vars)[l];
const digitsOf = (n: number, l: Lang): string => {
  const set = say("digits", l);
  return String(n).replace(/\d/g, (d) => set[Number(d)]!);
};

const copyFor = (l: Lang): Copy => ({
  holdHint: (s) => say("holdHint", l, { s: digitsOf(s, l) }),
  holdDone: say("holdDone", l), holdCancel: say("holdCancel", l),
  slideHint: say("slideHint", l), slideDone: say("slideDone", l),
  switchOn: say("switchOn", l), switchOff: say("switchOff", l),
  scrubHint: say("scrubHint", l),
});

export const COPY: Record<Lang, Copy> = { en: copyFor("en"),
  ar: copyFor("ar") };
