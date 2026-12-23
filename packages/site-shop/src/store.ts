// The shop's orders in the platform's Store, under the client, so a
// restart loses none.
import type { MarketingStore } from "@payroll/marketing/marketing";
import type { OrderStore } from "./orders";
import { emptyLedger, type Ledger } from "./stock";
import type { Order } from "./types";

const orderOf = ({ client: _c, ...o }: { client: string }) => o as Order;

export function storedOrders(store: MarketingStore, client: string):
OrderStore {
  return {
    async ledger(change) {
      for (let tries = 0; tries < 50; tries++) {
        const had = await store.get(client, "stock-ledger", "stock");
        if (!had.ok && had.code !== "not-found") {
          throw new Error(`the stock was not read: ${had.code}`);
        }
        const was: Ledger = had.ok ? { stated: had.record.stated,
          taken: had.record.taken as Ledger["taken"] } : emptyLedger();
        const next = change(was);
        if (!next) return was;
        const record = { client, id: "stock", ...next };
        const r = had.ok
          ? await store.replace(client, "stock-ledger", record, had.version)
          : await store.create(client, "stock-ledger", record);
        if (r.ok) return next;
      }
      throw new Error("the stock was not saved");
    },
    async get(id) {
      const r = await store.get(client, "shop-order", id);
      if (r.ok) return orderOf(r.record);
      if (r.code === "not-found") return undefined;
      throw new Error(`the order was not read: ${r.code}`);
    },
    async create(order) {
      const r = await store.create(client, "shop-order",
        { ...order, client });
      if (r.ok) return order;
      const had = await store.get(client, "shop-order", order.id);
      if (had.ok) return orderOf(had.record);
      throw new Error(`the order was not saved: ${r.code}`);
    },
    async put(order) {
      const record = { ...order, client };
      const had = await store.get(client, "shop-order", order.id);
      const r = had.ok
        ? await store.replace(client, "shop-order", record, had.version)
        : await store.create(client, "shop-order", record);
      if (!r.ok) throw new Error(`the order was not saved: ${r.code}`);
    },
    async update(id, change) {
      for (let tries = 0; tries < 50; tries++) {
        const had = await store.get(client, "shop-order", id);
        if (!had.ok && had.code === "not-found") return undefined;
        if (!had.ok) throw new Error(`the order was not read: ${had.code}`);
        const next = change(orderOf(had.record));
        if (!next) return undefined;
        const r = await store.replace(client, "shop-order",
          { ...next, client }, had.version);
        if (r.ok) return next;
      }
      throw new Error("the order was not saved");
    },
    async all() {
      const r = await store.list(client, "shop-order");
      if (!r.ok) throw new Error(`orders were not read: ${r.code}`);
      return r.records.map((x) => orderOf(x.record));
    },
  };
}
