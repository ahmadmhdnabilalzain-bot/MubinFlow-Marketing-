// The People port over the Store: a customer's record and what the
// customer consented to (`marketing-email`, `marketing-messages`, ...).
// A customer has a client's records only: nothing here crosses clients.
import {
  marketingOk, marketingRefuse, type MarketingPeople, type MarketingStore,
} from "@payroll/marketing/marketing";

export function storePeople(store: MarketingStore): MarketingPeople {
  const no = (what: string) => marketingRefuse("not-found", `no ${what}`);
  return {
    customer: async (client, id) => {
      const r = await store.get(client, "customer", id);
      return r.ok ? marketingOk({ customer: r.record })
        : no("such customer");
    },
    saveCustomer: async (client, customer) => {
      if (customer.client !== client) return marketingRefuse(
        "client-mismatch", "another client's customer");
      const r = await store.create(client, "customer", customer);
      if (r.ok) return marketingOk();
      if (r.code !== "exists") return marketingRefuse("invalid-input",
        r.message);
      const had = await store.get(client, "customer", customer.id);
      if (!had.ok) return no("such customer");
      const w = await store.replace(client, "customer", customer,
        had.version);
      return w.ok ? marketingOk() : marketingRefuse("invalid-input",
        w.message);
    },
    consent: async (client, id, kind) => {
      const r = await store.get(client, "customer-consent",
        `${id}/${kind}`);
      return r.ok ? marketingOk({ consent: r.record })
        : no("consent of that kind");
    },
    saveConsent: async (client, consent) => {
      if (consent.client !== client) return marketingRefuse(
        "client-mismatch", "another client's consent");
      const key = `${consent.customer}/${consent.consent}`;
      const had = await store.get(client, "customer-consent", key);
      const w = had.ok ? await store.replace(client, "customer-consent",
        consent, had.version) : await store.create(client,
        "customer-consent", consent);
      return w.ok ? marketingOk() : marketingRefuse("invalid-input",
        w.message);
    },
  };
}
