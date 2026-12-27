// The attempts of `media_make`, kept in the Store as the records unit's
// `media-attempt` (one transaction marks the attempt a redo replaces).
// The tool names a piece by its key; the record names it by its id,
// which the host's resolver gives (a slot's id by default).
import {
  MarketingMediaAttempt, type MarketingMediaAttempt as Row,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import { marketingKeyedId } from "./common";
import type { MakeAttempt, MakeAttempts } from "./make-attempts";
import { marketingAttemptsOf, marketingRecordAttempt }
  from "./records-attempt";

/** Resolves a piece's key to the id its records carry. */
export type MakePieceId = (client: string, key: string) =>
  string | Promise<string>;

const slotId: MakePieceId = (client, key) =>
  marketingKeyedId("piece", client, key);
const planId = (client: string, piece: string) =>
  marketingKeyedId("generation-plan", client, piece);
const keyOf = (r: { piece: string; asset: string; attempt: number }) =>
  `${r.piece}/${r.asset}/${r.attempt}`;

const LOOK = { usable: "usable", problem: "not-usable" } as const;

function toRow(a: MakeAttempt, piece: string, plan: string): unknown {
  return { client: a.client, piece, plan, asset: a.asset,
    attempt: a.attempt, kind: a.kind, adapter: a.provider,
    model: a.model, prompt: a.prompt, seed: a.seed, estimate: a.estimate,
    cost: a.cost, state: a.state, key: a.key, madeAt: a.at,
    ...(a.file ? { file: a.file } : {}),
    ...(a.replaces ? { replaces: a.replaces } : {}),
    ...(a.why ? { reason: a.why } : {}),
    ...(a.note ? { note: a.note } : {}),
    ...(a.said ? { said: a.said } : {}),
    ...(a.looked && a.looked !== "not-available"
      ? { looked: LOOK[a.looked] } : {}) };
}

function fromRow(r: Row, piece: string): MakeAttempt {
  return { client: r.client, piece, asset: r.asset, attempt: r.attempt,
    kind: r.kind, key: r.key ?? "", provider: r.adapter, model: r.model,
    prompt: r.prompt, seed: r.seed ?? 0, estimate: r.estimate,
    cost: r.cost, state: r.state, at: r.madeAt,
    ...(r.file ? { file: r.file } : {}),
    ...(r.replaces ? { replaces: r.replaces } : {}),
    ...(r.reason ? { why: r.reason } : {}),
    ...(r.note ? { note: r.note } : {}),
    ...(r.said ? { said: r.said } : {}),
    ...(r.looked ? { looked: r.looked === "usable" ? "usable" as const
      : "problem" as const } : {}) };
}

/** The Store-backed attempts. */
export function marketingStoreMakeAttempts(store: MarketingStore,
  pieceOf: MakePieceId = slotId): MakeAttempts {
  const list = async (client: string, piece: string) => {
    const id = await pieceOf(client, piece);
    return (await marketingAttemptsOf(store, client, id))
      .map((r) => fromRow(r, piece))
      .sort((a, b) => a.at.localeCompare(b.at) || a.attempt - b.attempt);
  };
  return {
    list,
    async byKey(client, piece, key) {
      return (await list(client, piece)).find((a) => a.key === key)
        ?? null;
    },
    async claim(a) {
      const old = (await list(a.client, a.piece)).find((x) =>
        x.key === a.key || (x.asset === a.asset
          && x.attempt === a.attempt));
      if (old) return marketingOk({ claimed: false, attempt: old });
      const id = await pieceOf(a.client, a.piece);
      const w = await marketingRecordAttempt(store,
        toRow(a, id, planId(a.client, id)));
      return w.ok ? marketingOk({ claimed: true, attempt: a })
        : marketingRefuse("refused", w.message);
    },
    async update(a) {
      const id = await pieceOf(a.client, a.piece);
      const at = keyOf({ piece: id, asset: a.asset, attempt: a.attempt });
      const old = await store.get(a.client, "media-attempt", at);
      if (!old.ok) return marketingRefuse("refused", old.message);
      const next = MarketingMediaAttempt.safeParse({
        ...old.record, ...(toRow(a, id, old.record.plan) as object),
        ...(old.record.replacedBy ? { replacedBy: old.record.replacedBy }
          : {}) });
      if (!next.success) return marketingRefuse("refused",
        "the attempt is not in its shape");
      const w = await store.replace(a.client, "media-attempt", next.data,
        old.version);
      return w.ok ? marketingOk() : marketingRefuse("refused", w.message);
    },
  };
}
