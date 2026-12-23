// The live run (LEDGER 4kg): one order from the client's sheet to a
// delivered, paid order on the recorded payment door, through the real
// code path, with a UAE case in Arabic. Writes nothing; prints the
// proof. `node --import tsx packages/site-shop/scripts/live-run.ts`.
import {
  addToCart, buyerFromForm, confirmPayment, emptyCart, loadCatalog,
  markDelivered, memoryStore, placeOrder, recordedDoor, renderCheckout,
  requestRefund, startPayment, type ClientRow, type Policy,
} from "../src";

const ACCOUNT = "client-merchant-001";
const NOW = "2026-12-20T09:00:00Z";
const rows: ClientRow[] = [
  { id: "dates-ajwa", name: { en: "Ajwa dates 500 g", ar: "تمر عجوة ٥٠٠ غ" },
    priceFils: 4500, statedBy: "client", statedAt: "2026-12-01", stock: 10 },
  { id: "no-price", name: { en: "Gift tin", ar: "علبة هدية" },
    statedBy: "client", statedAt: "2026-12-01", stock: 4 },
];
const policy: Policy = {
  merchant: { accountRef: ACCOUNT, ownedBy: "client",
    legalName: "Sample Dates Trading" },
  refund: { text: { en: "Refunds within 7 days of delivery.",
    ar: "الاسترداد خلال ٧ أيام من التسليم." },
  windowDays: 7, excluded: [], statedBy: "client" },
  delivery: { dubai: { fils: 1500, statedBy: "client",
    statedAt: "2026-12-01" } },
};

const say = (k: string, v: unknown) =>
  console.log(`${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`);
const must = <T>(r: { ok: true; value: T } | { ok: false; reason: string }) => {
  if (!r.ok) throw new Error(r.reason);
  return r.value;
};

async function main(): Promise<void> {
  console.log("=== 1. the client's sheet ===");
  const catalog = loadCatalog(rows);
  say("kept", [...catalog.products.keys()]);
  say("refused", catalog.rejected);
  console.log("=== 2. cart and checkout page (Arabic) ===");
  const cart = must(addToCart(emptyCart(), catalog, "dates-ajwa", 2));
  say("cart", cart);
  console.log(renderCheckout(policy, 9000, "ar"));
  console.log("=== 3. a card typed into the form is refused ===");
  const form = { name: "Sample Buyer", phone: "+971 50 123 4567",
    emirate: "dubai", address: "Villa 12, Al Wasl" };
  const bad = buyerFromForm({ ...form, address: "4242 4242 4242 4242" });
  say("result", bad.ok ? "accepted" : `${bad.code}: ${bad.reason}`);
  console.log("=== 4. order, payment door, paid, delivered ===");
  const store = memoryStore();
  const door = recordedDoor(ACCOUNT);
  const buyer = must(buyerFromForm(form));
  const order = must(await placeOrder({ id: "order-1", cart, catalog,
    policy, buyer, now: NOW, store }));
  await store.put(order);
  say("placed", { state: order.state, totalFils: order.totalFils });
  const page = must(await startPayment(store, door, policy.merchant,
    "order-1", "https://shop.example/thanks"));
  say("hosted page", page.url);
  door.settle((await store.get("order-1"))!.payRef!, "paid");
  const paid = must(await confirmPayment(store, door, "order-1", NOW));
  const done = must(await markDelivered(store, "order-1", NOW));
  say("states", [order.state, paid.state, done.state]);
  console.log("=== 5. what the door was told ===");
  for (const c of door.calls) say(c.call, c);
  say("payee is the client's account", door.calls.some((c) =>
    c.call === "begin" && c.req.payee === ACCOUNT));
  console.log("=== 6. refund by the client's rule ===");
  const late = "2026-12-29T09:00:00Z";
  const r = await requestRefund(store, policy.refund, "order-1", late);
  say("day 9", r.ok ? r.value.state : `${r.code}: ${r.reason}`);
  console.log("=== 7. the stored order ===");
  console.log(JSON.stringify((await store.get("order-1")), null, 1));
}
main().catch((e) => { console.error(e); process.exit(1); });
