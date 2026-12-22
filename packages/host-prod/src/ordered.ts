// Whether a client's period has services an agent can be given. A period
// with no stored scope (a day past the order's end, say) cannot run an
// agent: its packs are chosen by the scope, so the run would fail and
// be tried again for ever, holding the client's other work behind it.
import type { ProdHost } from "./build";

export async function ordered(h: ProdHost, client: string,
  period: string): Promise<boolean> {
  return (await h.ports.store.get(client, "scope", period)).ok;
}

export const notOrdered = (period: string) =>
  `no order for ${period} yet`;
