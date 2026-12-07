// The rivals whose own website `site_look` may open: those a signed
// research dossier or a signed competitor watch names, with the address
// written in the document. The host reads them from the stored
// documents; an agent's say-so, an unsigned draft, a rival that a later
// watch dropped and a social platform's page are never enough.
import {
  marketingSiteAddressCheck, marketingSiteIsSocial,
} from "@payroll/contract";
import type { MarketingToolEnv } from "./toolhost-types";

/** A rival named in a signed document, with its own website. */
export type SiteRival = { name: string; website: string };

const SIGNED = ["signed-off", "released"];
type Row = Record<string, unknown>;
type Doc = { envelope: { artifact: string; version: number;
  status: string }; period?: string | undefined; body: unknown };

const rows = (v: unknown): Row[] => Array.isArray(v)
  ? v.filter((r): r is Row => typeof r === "object" && r !== null) : [];
const at = (o: unknown, ...path: string[]): unknown => path.reduce(
  (v, k) => (v as Row | undefined)?.[k], o);

function usable(site: unknown): string | null {
  if (typeof site !== "string") return null;
  const a = marketingSiteAddressCheck(site);
  return a.ok && !marketingSiteIsSocial(a.url) ? a.url : null;
}

/** Rows of one document as `[name, website, dropped]`. */
function namedIn(d: Doc): [string, string | null, boolean][] {
  if (d.envelope.artifact === "research-dossier") {
    return rows(at(d.body, "competitors", "set")).map((r) =>
      [String(r["name"] ?? ""), usable(r["website"]), false]);
  }
  return rows(at(d.body, "setWatched", "rivals")).map((r) =>
    [String(r["rival"] ?? ""), usable(r["website"]),
      r["status"] === "dropped"]);
}

/** The rivals that may be looked at, from the signed documents. The
 * later document wins: a rival the latest watch dropped is out. */
export async function signedRivals(env: MarketingToolEnv,
  drafts = false): Promise<SiteRival[]> {
  const { run, ports } = env;
  // The strategist may look at the leaders of its own draft dossier,
  // so that it can confirm each on its own pages before it signs.
  const l = await ports.store.list(run.client, "document", (d) =>
    ["research-dossier", "competitor-watch"].includes(d.envelope.artifact)
    && (SIGNED.includes(d.envelope.status) || (drafts
      && d.envelope.artifact === "research-dossier"
      && d.envelope.author === "marketing-strategist")));
  if (!l.ok) return [];
  const docs = l.records.map((r) => r.record as Doc).sort((a, b) =>
    (a.period ?? "").localeCompare(b.period ?? "")
    || a.envelope.version - b.envelope.version);
  const held = new Map<string, SiteRival>();
  for (const d of docs) {
    for (const [name, website, dropped] of namedIn(d)) {
      if (name === "") continue;
      if (dropped) held.delete(name);
      else if (website !== null) held.set(name, { name, website });
    }
  }
  return [...held.values()];
}
