// The English a screen listed as held may show (LEDGER 4wa): only the
// lines of its listed groups that have no passing Arabic. Anything else
// in English, and any screen not listed, still fails.
import { marketingClientLine } from "@payroll/contract";
import held from "../../../../org/client-arabic/held.json";
import list from "../../../../org/client-arabic/held-list.json";
import chats from "../../../../org/client-arabic/groups/service-chats.json";
import social
  from "../../../../org/client-arabic/groups/app-start-social.json";

type Lines = Record<string, unknown>;
const FILES: Record<string, Lines> = {
  "service-chats": chats.en, "app-start-social": social.en };
const SCREENS: Record<string, { groups: string[] }> = list.screens;

export function heldEnglish(route: string): Set<string> {
  const out = new Set<string>();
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
