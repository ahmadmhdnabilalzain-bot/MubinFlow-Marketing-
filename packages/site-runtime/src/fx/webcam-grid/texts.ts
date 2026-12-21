// Wording for the camera grid, English and Arabic. Plain statements of
// what the button does and where the picture goes; no claim about any
// law or standard.
// ARABIC: written for layout and plain meaning; the attested-usage check
// (LEDGER 4cx) is still pending.
import { clientLine, shownDir } from "../../../../../org/client-arabic/lines";
import type { Lang } from "../../consent";

export interface CamTexts {
  dir: "ltr" | "rtl";
  on: string; off: string; again: string; note: string;
  label: string; stillLabel: string;
  idle: string; asking: string; live: string; snapshot: string;
  denied: string; unavailable: string;
}

const KEYS = ["on", "off", "again", "note", "label", "stillLabel", "idle",
  "asking", "live", "snapshot", "denied", "unavailable"] as const;
const build = (l: Lang): CamTexts => ({
  dir: shownDir(l, "fx-webcam.on"),
  ...Object.fromEntries(KEYS.map((k) =>
    [k, clientLine(`fx-webcam.${k}`)[l]])) as Omit<CamTexts, "dir">,
});

export const EN: CamTexts = build("en");
export const AR: CamTexts = build("ar");

export const textsFor = (lang: Lang): CamTexts => lang === "ar" ? AR : EN;
