// What a signed-in client wrote to support: their answer to a question a
// senior seat asked them (LEDGER 4er).
import type { ProdHost } from "./build";

export const clientWords = (h: ProdHost) => async (client: string) => {
  const l = await h.ports.store.list(client, "support-entry", (r) =>
    r.signedIn && r.topic !== "complaint" && r.topic !== "payment");
  if (!l.ok) throw new Error(`the client's words: ${l.message}`);
  return l.records.map((x) => x.record);
};
