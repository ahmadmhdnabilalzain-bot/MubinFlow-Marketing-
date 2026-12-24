// The one step a paid order waits on: the client replies "confirm" to
// the page read back to them. While the review is held no real page is
// written, so the walk hands in a stand-in one.
import { answerReadBack } from "../../packages/worker-service/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { readBackStep }
  from "../../packages/host-prod/src/read-back-order";
import type { World } from "./world";

export async function confirmPage(w: World, client: string,
  order: string): Promise<boolean> {
  const o = await w.h.ports.store.get(client, "signup-order", order);
  const readBack = w.wiring.readBack;
  if (!readBack || (o.ok && o.record.service === "website")) return false;
  const step = readBackStep(w.h, { ...readBack, page: async () => ({
    en: "A stand-in page.", ar: "صفحة تجريبية." }) });
  await step.run();
  const said = await answerReadBack(pgRecords(w.db, w.h.time.iso), client,
    order, { text: "confirm", by: "u-journey", at: w.h.time.iso(),
      isWord: () => true });
  if (said !== "confirmed") throw new Error("no page to confirm");
  await step.run();
  await w.round();
  return true;
}
