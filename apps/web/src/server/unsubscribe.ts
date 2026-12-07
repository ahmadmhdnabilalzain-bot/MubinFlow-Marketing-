// A person's own withdrawal of consent to marketing e-mail, from the
// link in a message. The link names the customer only, so the client
// is found by whose records hold that customer's consent; where more
// than one client does, nothing is changed and the person is told so.
import type { HostKit } from "./kit";

export type Withdrawal = "found" | "done" | "already" | "unknown"
  | "ambiguous" | "off";

const KIND = "marketing-email";

/** Looks the customer up. `act` false only looks. */
export async function withdrawal(k: HostKit, id: string, act: boolean):
Promise<Withdrawal> {
  const all = await k.ports.store.operatorViewClientIds();
  if (!all.ok) return "off";
  const hits: { client: string; consent: any }[] = [];
  for (const client of all.clients) {
    const c = await k.ports.people.consent(client, id, KIND);
    if (c.ok) hits.push({ client, consent: c.consent });
    else if (c.code === "not-connected") return "off";
  }
  if (hits.length === 0) return "unknown";
  if (hits.length > 1) return "ambiguous";
  const [h] = hits;
  if (h!.consent.withdrawnAt) return "already";
  if (!act) return "found";
  const at = new Date().toISOString();
  const w = await k.ports.people.saveConsent(h!.client, { ...h!.consent,
    withdrawnAt: Date.parse(at) >= Date.parse(h!.consent.givenAt)
      ? at : h!.consent.givenAt });
  return w.ok ? "done" : "off";
}
