import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import {
  confirmPayment, releaseStock, startPayment, storedOrders, placeOrder,
  buyerFromForm, addToCart, emptyCart, inStock,
} from "../src";
import { NOW, buyerForm, fresh } from "./kit";

const C = "demo-bakery";

describe("shop orders in the store", () => {
  it("are still there for a restarted shop", async () => {
    const platform = marketingMemoryStore();
    const f = fresh();
    const cart = addToCart(emptyCart(), f.catalog, "dates-ajwa", 2);
    const buyer = buyerFromForm(buyerForm());
    if (!cart.ok || !buyer.ok) throw new Error("set-up");
    const first = storedOrders(platform, C);
    const o = await placeOrder({ id: "o1", cart: cart.value,
      catalog: f.catalog, store: first, policy: f.policy,
      buyer: buyer.value, now: NOW });
    if (!o.ok) throw new Error(o.reason);
    await startPayment(first, f.door, f.policy.merchant, "o1", "https://x");
    const again = storedOrders(platform, C);
    f.door.settle((await again.get("o1"))!.payRef!, "failed");
    const r = await confirmPayment(again, f.door, "o1", NOW);
    expect(r.ok && r.value.state).toBe("cancelled");
    await releaseStock(again, "o1");
    await releaseStock(storedOrders(platform, C), "o1");
    expect((await inStock(again, f.catalog))
      .products.get("dates-ajwa")?.stock).toBe(10);
    expect(await storedOrders(platform, "other-client").all()).toEqual([]);
  });
});
