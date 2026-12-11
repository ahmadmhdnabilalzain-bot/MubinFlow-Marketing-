// The creator store: records kept by client and id, one rule for
// writing (parsed, never overwritten by a different client's record)
// and a ranked shortlist for a brief.
import {
  MarketingCreatorBrief, MarketingCreatorRecord, MarketingCreatorResult,
  type MarketingCreatorScore,
  type MarketingPermitLookup,
} from "./creator-types";
import { marketingScoreCreator } from "./creator-score";

export type MarketingCreatorAnswer<T extends object> =
  ({ ok: true } & T) | { ok: false; code: string; message: string };

const no = (code: string, message: string) =>
  ({ ok: false as const, code, message });

export type MarketingCreatorStore = {
  put(raw: unknown):
    MarketingCreatorAnswer<{ creator: MarketingCreatorRecord }>;
  get(client: string, id: string): MarketingCreatorRecord | null;
  list(client: string): MarketingCreatorRecord[];
  addResult(client: string, id: string, raw: unknown):
    MarketingCreatorAnswer<{ creator: MarketingCreatorRecord }>;
  shortlist(client: string, brief: unknown, look: MarketingPermitLookup,
    limit?: number):
    MarketingCreatorAnswer<{ ranked: MarketingCreatorRanked[] }>;
};
export type MarketingCreatorRanked = {
  creator: MarketingCreatorRecord; score: MarketingCreatorScore;
};

/** An in-memory store; the host binds the same shape to the Store. */
export function marketingMemoryCreatorStore(): MarketingCreatorStore {
  const rows = new Map<string, MarketingCreatorRecord>();
  const key = (c: string, id: string) => `${c}\u0000${id}`;
  const get = (c: string, id: string) => rows.get(key(c, id)) ?? null;
  return {
    get,
    list: (client) => [...rows.values()].filter((r) => r.client === client),
    put(raw) {
      const p = MarketingCreatorRecord.safeParse(raw);
      if (!p.success) return no("bad-creator", "the creator record is "
        + `not valid at ${p.error.issues.map((i) => i.path.join("."))
          .join(", ")}`);
      rows.set(key(p.data.client, p.data.id), p.data);
      return { ok: true, creator: p.data };
    },
    addResult(client, id, raw) {
      const c = get(client, id);
      if (!c) return no("no-creator", "no creator under that id");
      const r = MarketingCreatorResult.safeParse(raw);
      if (!r.success) return no("bad-result", "the result is not valid");
      if (c.results.some((x) => x.campaign === r.data.campaign)) {
        return no("duplicate-result", "that campaign is already kept");
      }
      const next = { ...c, results: [...c.results, r.data] };
      rows.set(key(client, id), next);
      return { ok: true, creator: next };
    },
    shortlist(client, rawBrief, look, limit = 10) {
      const b = MarketingCreatorBrief.safeParse(rawBrief);
      if (!b.success) return no("bad-brief", "the brief is not valid");
      const ranked = [...rows.values()].filter((r) => r.client === client)
        .map((creator) => ({ creator,
          score: marketingScoreCreator(creator, b.data, look) }))
        .filter((x) => x.score.usable)
        .sort((a, c) => c.score.total - a.score.total
          || a.creator.id.localeCompare(c.creator.id))
        .slice(0, limit);
      return { ok: true, ranked };
    },
  };
}
