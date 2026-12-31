// The attempts of `media_make`, behind a port of their own: the record
// is another unit's, and joining it is a swap of this port. Every
// attempt keeps its prompt, seed, model, cost and file; a redo names
// the attempt it replaces and why. Operator-only: no client sees one.
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports";
import { marketingKeyedId, marketingWorkScope } from "./common";

/** Where an attempt stands. `pending` is claimed, not yet answered;
 * `made` waits for the reviewer. */
export type MakeAttemptState = "pending" | "made" | "accepted" | "rejected"
  | "failed" | "failed-charged";

/** One attempt at one asset. */
export type MakeAttempt = {
  client: string; piece: string; asset: string; attempt: number;
  kind: "image" | "video" | "voice" | "music" | "sound" | "model";
  /** The act-once key: a second call with it is the first answer. */
  key: string;
  provider: string; model: string; prompt: string; seed: number;
  /** Millionths of a dollar, as the provider charged. */
  estimate: number; cost: number; file?: string; state: MakeAttemptState;
  replaces?: number; why?: string;
  /** The agent who made it: the one a refusal is talked with. */
  by?: string;
  /** What the viewer made of the file; none until it looked. */
  looked?: "usable" | "problem" | "not-available";
  note?: string; at: string;
  /** The maker's words while their talk could not be read. */
  said?: string;
};

type R<T extends object> = Promise<MarketingAnswer<T, "refused">>;

/** The port. `claim` is atomic: one attempt per key and per number. */
export interface MakeAttempts {
  claim(a: MakeAttempt): R<{ claimed: boolean; attempt: MakeAttempt }>;
  update(a: MakeAttempt): R<object>;
  byKey(client: string, piece: string, key: string):
  Promise<MakeAttempt | null>;
  /** Every attempt of a piece, in the order made. */
  list(client: string, piece: string): Promise<MakeAttempt[]>;
}

/** The in-memory form: the default, for tests and the pilot. */
export function marketingMemoryMakeAttempts(): MakeAttempts {
  const rows: MakeAttempt[] = [];
  const same = (a: MakeAttempt) => (b: MakeAttempt) =>
    b.client === a.client && b.piece === a.piece && b.asset === a.asset
    && b.attempt === a.attempt;
  return {
    async claim(a) {
      const old = rows.find((b) => b.client === a.client
        && b.piece === a.piece && b.key === a.key) ?? rows.find(same(a));
      if (old) return marketingOk({ claimed: false, attempt: { ...old } });
      rows.push({ ...a });
      return marketingOk({ claimed: true, attempt: { ...a } });
    },
    async update(a) {
      const i = rows.findIndex(same(a));
      if (i < 0) return marketingRefuse("refused", "no such attempt");
      rows[i] = { ...a };
      return marketingOk();
    },
    async byKey(client, piece, key) {
      const r = rows.find((b) => b.client === client
        && b.piece === piece && b.key === key);
      return r ? { ...r } : null;
    },
    async list(client, piece) {
      return rows.filter((b) => b.client === client && b.piece === piece)
        .map((b) => ({ ...b }));
    },
  };
}

/** The key an attempt is kept under: the agent's word within its work. */
export const marketingAttemptKey = (task: { jobNumber?: string | undefined;
  period: string }, key: string) =>
  marketingKeyedId("attempt", marketingWorkScope(task), key);

/** The attempt the agent's key already made for this task's work. One
 * kept under the bare key names no work: it is this task's only where
 * it was made after the task was. */
export async function marketingAttemptByKey(attempts: MakeAttempts,
  task: { jobNumber?: string | undefined; period: string; createdAt: string },
  client: string, piece: string, key: string) {
  const own = await attempts.byKey(client, piece,
    marketingAttemptKey(task, key));
  if (own) return own;
  const bare = await attempts.byKey(client, piece, key);
  return bare && Date.parse(bare.at) >= Date.parse(task.createdAt)
    ? bare : null;
}
