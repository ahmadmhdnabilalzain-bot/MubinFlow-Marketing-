// A question for a person is never lost with the step that raised it. A
// row filed on a step's handle goes with the step when that is refused or
// fails, so the Store files it again outside, after the refusal. One row
// to a matter: filing it twice keeps one.
import { AsyncLocalStorage } from "node:async_hooks";
import type { MarketingStore } from "./store";
import { marketingRefuse } from "./common";

type Again = (store: MarketingStore) => Promise<boolean>;
const RAISED = new AsyncLocalStorage<Again[]>();

/** Told by whoever files a question. Outside a transaction: nothing. */
export function marketingRaised(again: Again): void {
  RAISED.getStore()?.push(again);
}

/** Runs one transaction of `store`. Of nested ones (a Store built on
 * another) the outermost files, so that its own writing keeps the row. */
export async function marketingRowsKept<R extends { ok: boolean }>(
  store: () => MarketingStore, run: () => Promise<R>): Promise<R> {
  if (RAISED.getStore()) return run();
  const raised: Again[] = [];
  const r = await RAISED.run(raised, run);
  if (r.ok) return r;
  for (const again of raised) {
    if (!await again(store())) {
      return marketingRefuse("store-failed", "the question the step "
        + "raised could not be filed") as unknown as R;
    }
  }
  return r;
}
