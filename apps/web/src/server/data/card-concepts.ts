// The card path's records as the client may see them (LEDGER 4yg, 4yh):
// each shown card with its passed picture. Only the card id, its
// headline and the picture reference leave here: no scores, faults,
// seats or costs.
import type { MarketingStoreOps } from "@payroll/marketing/marketing";

/** How a card moves (LEDGER 5bt); told in one line under it (5bu). */
export type Moves = "live-3d" | "film" | "made-3d";
const MOVES: readonly string[] = ["live-3d", "film", "made-3d"];
export type CardRow = { concept: string; headline: string;
  image?: string; outcome: string; moves?: Moves };
export type CardSet = { rows: CardRow[]; version: number };

type Doc = { jobNumber?: string; envelope: { artifact: string;
  version: number }; body: Record<string, unknown> };

async function newest(s: MarketingStoreOps, client: string, job: string,
  artifact: string): Promise<Doc | null> {
  const l = await s.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.artifact === artifact);
  if (!l.ok) return null;
  const docs = l.records.map((r) => r.record as Doc);
  return docs.sort((a, b) => b.envelope.version
    - a.envelope.version)[0] ?? null;
}

type Picture = { card: string; headline: string; image?: string;
  outcome: string };

/** The passed pictures of the newest card previews, in the order the
 * cards were shown; null when the job is not on the card path. */
export async function cardSetOf(s: MarketingStoreOps, client: string,
  job: string): Promise<CardSet | null> {
  const pics = await newest(s, client, job, "card-preview");
  if (!pics) return null;
  const cards = await newest(s, client, job, "concept-cards");
  const shown = (cards?.body["shown"] ?? []) as string[];
  const kept = (cards?.body["kept"] ?? []) as
    { id: string; filled?: { suits?: string } }[];
  const movesOf = (id: string): { moves?: Moves } => {
    const s = kept.find((k) => k.id === id)?.filled?.suits;
    return s && MOVES.includes(s) ? { moves: s as Moves } : {};
  };
  const at = (id: string) => {
    const i = shown.indexOf(id);
    return i < 0 ? shown.length : i;
  };
  const list = (pics.body["cards"] ?? []) as Picture[];
  const rows = list.filter((p) => p.outcome === "passed" && p.image)
    .map((p) => ({ concept: p.card, headline: p.headline,
      image: p.image!, outcome: p.outcome, ...movesOf(p.card) }))
    .sort((a, b) => at(a.concept) - at(b.concept));
  return { rows, version: pics.envelope.version };
}
