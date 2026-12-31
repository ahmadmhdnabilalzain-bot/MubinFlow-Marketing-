// The English a screen listed as held may show (LEDGER 4wa): only the
// lines of its listed groups that have no passing Arabic. Anything else
// in English, and any screen not listed, still fails.
import { marketingClientLine } from "@payroll/contract";
import held from "../../../../org/client-arabic/held.json";
import list from "../../../../org/client-arabic/held-list.json";
import en from "../../src/messages/en.json";
import { HELD_LINES } from "../../src/i18n/arabic-held";
import chats from "../../../../org/client-arabic/groups/service-chats.json";
import social
  from "../../../../org/client-arabic/groups/app-start-social.json";

type Lines = Record<string, unknown>;
const FILES: Record<string, Lines> = {
  "service-chats": chats.en, "app-start-social": social.en };
const SCREENS: Record<string, { groups: string[] }> = list.screens;

/** The app's own held lines a screen shows, named one by one. */
const APP: Record<string, string[]> = {
  "/client/job/[job]/concepts": ["me.talk.say"],
  "/client/plan": ["me.plan.lead"] };

/** A line of the app's English file, as the screen reader cuts it: with
 * no full stop, 60 characters at most. */
const lineOf = (key: string) => String(key.split(".").reduce<unknown>(
  (v, k) => (v as Lines)[k], en)).replace(/\.$/, "").slice(0, 60).trim();

export function heldEnglish(route: string): Set<string> {
  const out = new Set<string>();
  for (const k of APP[route] ?? []) {
    // only while it is held: once judged, the exemption is a fault
    if (HELD_LINES.includes(k)) out.add(lineOf(k));
  }
  for (const g of SCREENS[route]?.groups ?? []) {
    const keys = [...Object.keys(FILES[g] ?? {}),
      ...Object.keys((held.lines as Record<string, Lines>)[g] ?? {})];
    for (const k of keys) {
      const line = marketingClientLine(`${g}.${k}`);
      if (line.ar === line.en) out.add(line.en);
    }
  }
  return out;
}
