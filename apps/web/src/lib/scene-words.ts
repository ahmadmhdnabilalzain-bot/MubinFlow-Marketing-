// The words of the scene chat's form, from the `scene-chat-ui` group of
// the client Arabic store (LEDGER 4me): none typed into the page. Until
// the group has its gate record the reader gets the English.
import { marketingClientLine } from "@payroll/contract";
import type { Locale } from "../i18n/config";

const KEYS = ["title", "hint", "label", "send", "you", "us", "none",
  "waiting", "round"] as const;
export type SceneWords = Record<typeof KEYS[number], string>;

export const sceneWords = (lang: Locale): SceneWords =>
  Object.fromEntries(KEYS.map((k) =>
    [k, marketingClientLine(`scene-chat-ui.${k}`)[lang]])) as SceneWords;
