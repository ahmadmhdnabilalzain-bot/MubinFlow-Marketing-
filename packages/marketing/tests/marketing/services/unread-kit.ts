// A store whose reads of one collection fail, a set number of times or
// for ever: the stand-in for a disk or database that does not answer.
import { marketingRefuse } from "../../../src/marketing";

export type Fault = "refused" | "ok-null";
export const TIMES = [["once", 1], ["three times", 3],
  ["for ever", Infinity]] as const;

const answer = (how: Fault) => Promise.resolve(how === "ok-null"
  ? { ok: true, record: null, records: null, version: 1 }
  : marketingRefuse("transaction-failed", "down"));

/** `store` with the first `times` reads of `collection` failing. */
export function unreadable(store: any, collection: string, times: number,
  how: Fault = "refused", only?: "get" | "list") {
  const state = { left: times };
  const wrap = (s: any): any => ({ ...s,
    get: (c: string, k: string, key: string) =>
      k === collection && only !== "list" && state.left-- > 0
        ? answer(how)
        : s.get(c, k, key),
    list: (c: string, k: string, f?: unknown) =>
      k === collection && only !== "get" && state.left-- > 0
        ? answer(how) : s.list(c, k, f),
    ...(s.transaction ? { transaction: (c: string, step: any) =>
      s.transaction(c, (tx: any) => step(wrap(tx))) } : {}) });
  return wrap(store);
}

/** The talk-held rows the account manager has. */
export async function heldRows(store: any, client: string) {
  const l = await store.list(client, "alarm",
    (a: { kind: string }) => a.kind === "talk-held");
  return l.records.map((r: { record: any }) => r.record);
}
