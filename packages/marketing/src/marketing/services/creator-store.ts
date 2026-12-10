// The creator store: records kept by client and id, one rule for
// writing (parsed, never overwritten by a different client's record)
// and a ranked shortlist for a brief.
import {
  CreatorBrief, CreatorRecord, CreatorResult, type CreatorScore,
  type PermitLookup,
} from "./creator-types";
import { scoreCreator } from "./creator-score";

export type CreatorAnswer<T extends object> =
  ({ ok: true } & T) | { ok: false; code: string; message: string };

const no = (code: string, message: string) =>
  ({ ok: false as const, code, message });

export type CreatorStore = {
  put(raw: unknown): CreatorAnswer<{ creator: CreatorRecord }>;
  get(client: string, id: string): CreatorRecord | null;
  list(client: string): CreatorRecord[];
  addResult(client: string, id: string, raw: unknown):
    CreatorAnswer<{ creator: CreatorRecord }>;
  shortlist(client: string, brief: unknown, look: PermitLookup,
    limit?: number): CreatorAnswer<{ ranked: Ranked[] }>;
};
export type Ranked = { creator: CreatorRecord; score: CreatorScore };

/** An in-memory store; the host binds the same shape to the Store. */
export function memoryCreatorStore(): CreatorStore {
  const rows = new Map<string, CreatorRecord>();
  const key = (c: string, id: string) => `${c}\u0000${id}`;
  const get = (c: string, id: string) => rows.get(key(c, id)) ?? null;
  return {
    get,
    list: (client) => [...rows.values()].filter((r) => r.client === client),
    put(raw) {
      const p = CreatorRecord.safeParse(raw);
      if (!p.success) return no("bad-creator", "the creator record is "
        + `not valid at ${p.error.issues.map((i) => i.path.join("."))
          .join(", ")}`);
      rows.set(key(p.data.client, p.data.id), p.data);
      return { ok: true, creator: p.data };
    },
    addResult(client, id, raw) {
      const c = get(client, id);
      if (!c) return no("no-creator", "no creator under that id");
      const r = CreatorResult.safeParse(raw);
      if (!r.success) return no("bad-result", "the result is not valid");
      if (c.results.some((x) => x.campaign === r.data.campaign)) {
        return no("duplicate-result", "that campaign is already kept");
      }
      const next = { ...c, results: [...c.results, r.data] };
      rows.set(key(client, id), next);
      return { ok: true, creator: next };
    },
    shortlist(client, rawBrief, look, limit = 10) {
      const b = CreatorBrief.safeParse(rawBrief);
      if (!b.success) return no("bad-brief", "the brief is not valid");
      const ranked = [...rows.values()].filter((r) => r.client === client)
        .map((creator) => ({ creator,
          score: scoreCreator(creator, b.data, look) }))
        .filter((x) => x.score.usable)
        .sort((a, c) => c.score.total - a.score.total
          || a.creator.id.localeCompare(c.creator.id))
        .slice(0, limit);
      return { ok: true, ranked };
    },
  };
}
