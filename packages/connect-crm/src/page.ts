// Reading many pages: follows the provider's cursor up to the caller's
// page limit and says when it stopped early, so a short list is never
// taken for the whole list.
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "@payroll/marketing/marketing";
import type { Ans, Code } from "./call";
import type { CrmCtx } from "./ctx";

export type Page<T> = { items: T[]; next?: string | undefined };
export type Read<T> = { items: T[]; partial: boolean;
  next?: string };

/** A cursor goes into an address, so only plain characters pass. */
export const cursorOk = (c: unknown): c is string =>
  typeof c === "string" && /^[A-Za-z0-9_.=:+/-]{1,1000}$/.test(c);

export async function pages<T>(ctx: CrmCtx, cursor: unknown,
  get: (c: string | undefined) =>
    Promise<MarketingAnswer<Page<T>, Code>>): Ans<Read<T>> {
  if (cursor !== undefined && !cursorOk(cursor)) {
    return marketingRefuse("invalid-input", "cursor: not one we gave");
  }
  const max = ctx.o.maxPages ?? 20;
  const items: T[] = [];
  let at = cursor as string | undefined;
  for (let n = 0; n < max; n++) {
    const p = await get(at);
    if (!p.ok) return p;
    items.push(...p.items);
    at = p.next;
    if (!at) return marketingOk({ items, partial: false });
  }
  return marketingOk({ items, partial: true, next: at as string });
}
