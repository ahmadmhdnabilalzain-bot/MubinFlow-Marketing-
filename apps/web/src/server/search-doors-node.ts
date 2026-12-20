// The client's doors on the search order (LEDGER 4ry, 4sy): what the
// preview page shows of the change set, and the two acts the buttons
// make. Over the service's records, as the clock keeps them; the acts go
// through `recordSearchAct`, the one function that holds the rules
// (the reminder, silence, the revision rounds). Loaded by file address
// like search-start.ts.
import { REVISION_ROUNDS, roundsOf } from "@payroll/engine/marketing";
import {
  queuedMessages, recordSearchAct, searchPreviewLink,
  type SearchOrder, type ServiceRecords,
} from "@payroll/marketing-worker-service";

export type Lang = "en" | "ar";
export type SearchView =
  | { found: false }
  | { found: true; id: string; site: string;
    state: "preparing" | "waiting" | "approved";
    approvedBy?: "client" | "silence"; canComment: boolean;
    revised: number; arabicShown: boolean; hours: number;
    items: { id: string; section: string; level: string; owner: string;
      title: string; fix: string; where: string[] }[] };

const COLLECTION = "search-order";

/** The order's own id from the piece parameter `search/<id>`. */
export const searchIdOf = (piece: string | undefined): string | null => {
  const m = /^search\/([\w.-]{1,64})$/.exec(piece ?? "");
  return m ? m[1]! : null;
};

/** What the client reads of their change set, in their language. */
export async function searchViewOf(records: ServiceRecords,
  client: string, id: string, lang: Lang): Promise<SearchView> {
  const o = await records.get<SearchOrder>(COLLECTION, `${client}/${id}`);
  if (!o || o.client !== client) return { found: false };
  const shown = o.done.includes("preview") && !!o.set;
  const approved = o.done.includes("client-approval");
  const state = approved ? "approved" : shown ? "waiting" : "preparing";
  return { found: true, id: o.id, site: o.site, state,
    ...(o.approvedBy ? { approvedBy: o.approvedBy } : {}),
    canComment: state === "waiting"
      && roundsOf(o.revised) < REVISION_ROUNDS,
    revised: roundsOf(o.revised),
    arabicShown: o.set?.arabicShown ?? false, hours: 48,
    items: state === "preparing" ? [] : (o.set?.items ?? []).map((i) => ({
      id: i.id, section: i.section, level: i.level, owner: i.owner,
      title: i.title[lang], fix: i.fix[lang],
      where: i.evidence.map((e) => e.url).slice(0, 5) })) };
}

export type SearchAct = { kind: "approve" }
  | { kind: "comment"; text: string };

/** The client's act, kept by the one function that holds the rules. */
export function actOnSearch(env: Parameters<typeof recordSearchAct>[0],
  client: string, id: string, act: SearchAct) {
  return recordSearchAct(env, client, id, new Date().toISOString(), act);
}

/** The client's outbox lines, newest first, each with its link. */
export async function outboxOf(records: ServiceRecords, client: string,
  lang: Lang) {
  const all = await queuedMessages(records, client);
  return all.sort((a, b) => b.at.localeCompare(a.at)).map((m) => ({
    key: m.key, kind: m.kind, at: m.at, text: m[lang],
    ...(m.link ? { link: m.link } : {}) }));
}

export { searchPreviewLink };
