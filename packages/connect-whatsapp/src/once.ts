// Acts once: opens a key's entry, refuses a key used for something
// else, and hands back the first answer of a finished call.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans, Ctx } from "./api";
import type { Item } from "./ledger";
import { shapeOf } from "./ledger";

export type Opened = {
  items: Record<string, Item>; first?: Record<string, unknown>;
};

/** Opens `key` for `op`. A refusal if the key is another call's; the
 * first answer if the call finished before. */
export async function openKey(ctx: Ctx, client: string, key: string,
  op: string, input: unknown): Ans<Opened> {
  const shape = shapeOf(op, input);
  const o = await ctx.ledger.open(client, key, shape);
  if (o.shape !== shape) {
    return marketingRefuse("idempotency-conflict",
      "that key was used for something else");
  }
  const items = await ctx.ledger.items(client, key);
  const a = items["*"];
  return marketingOk({ items, ...(a?.state === "answer"
    ? { first: JSON.parse(a.json) as Record<string, unknown> } : {}) });
}

/** Keeps the first answer of a finished call. */
export async function finish(ctx: Ctx, client: string, key: string,
  answer: object): Promise<void> {
  await ctx.ledger.setItem(client, key, "*",
    { state: "answer", json: JSON.stringify(answer) });
}

/** A key is a short printable string. */
export const validKey = (k: unknown): k is string =>
  typeof k === "string" && /^[\x21-\x7e]{1,128}$/.test(k);
