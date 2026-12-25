// A client who brings their own logo: the answer the payment door reads
// (LEDGER 4lu), for tests of what holds an order after that.
import type { ProdHost } from "../src/build";
import { CLIENT } from "./kit";

export async function haveLogo(h: Pick<ProdHost, "ports">) {
  await h.ports.store.transaction(CLIENT, async (tx) => {
    const at = "2026-12-20T07:00:00Z";
    const r = await tx.create(CLIENT, "intake-chat", { client: CLIENT,
      order: "earlier", service: "website", status: "open", scenario: null,
      turns: [], benchmarks: [], brief: {}, briefVersion: 0, uploads: [],
      study: null, ready: false, startedAt: at, floor: { logoFiles: {
        value: "the logo file is attached", at } } });
    if (!r.ok) throw new Error(r.message);
    return r;
  });
}
