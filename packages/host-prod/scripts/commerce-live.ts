// Live run (4kg) of a client's booking page and shop: two hosts, each
// with its own pool, on one real PostgreSQL, through the public doors.
// Stand-in payment door; nothing is sent. MARKETING_PG_URL names an
// empty database.
import { connectPg } from "@payroll/marketing-host-pg";
import {
  createBooking, recordedCalendar, storedBookings,
} from "@payroll/marketing-site-booking";
import { recordedDoor } from "@payroll/marketing-site-shop";
import { clientLine } from "../../../org/client-arabic/lines";
import {
  buildHost, commerceDoor, commerceSweep, ownerLists, parseConfig,
  saveSettings,
} from "../src";

const ar = (k: string) => clientLine(`commerce.${k}`).ar;
const url = process.env.MARKETING_PG_URL!;
const CLIENT = "demo-bakery";
let clock = Date.parse("2026-12-06T13:00:00+04:00");
const bank = recordedDoor("acct-client");
const deps = { doorFor: () => bank };
const say = (s: string) => console.log(s);

async function server() {
  const config = parseConfig({ notifier: { kind: "scripted" } });
  if (!config.ok) throw new Error(config.message);
  const db = await connectPg(url, { max: 4 });
  const r = await buildHost(config.config, { db, now: () => clock,
    env: { MARKETING_SECRETS_KEY: "0123456789abcdef".repeat(4) } });
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

const open = Object.fromEntries(["1", "2", "3", "4"].map((d) =>
  [d, [{ from: "09:00", to: "17:00" }]]));
const settings = (account?: string, stock = 1) => ({
  booking: { service: { en: "Consultation", ar: ar("bookTitle") }, open,
    closed: [], durationMin: 30, bufferMin: 0 },
  shop: { seller: "Demo Bakery", vat: "included", products: [{ id: "cake",
    name: { en: "Cake", ar: ar("shopTitle") }, priceFils: 5000, stock }],
  delivery: { dubai: 1500 }, returns: { en: "7 days.", ar: ar("payDelivery"),
    windowDays: 7 }, ...(account ? { account } : {}) },
});

const [one, two] = [await server(), await server()];
let ip = 0;
const call = async (h: typeof one, client: string, path: string,
  form?: Record<string, string>) => {
  const r = await commerceDoor(h, deps)(new Request(
    `http://x/site/${client}/${path}`, form ? { method: "POST",
      body: new URLSearchParams(form) } : {}), client, path.split("/"),
  { ip: `10.0.0.${ip++ % 250}` });
  return { status: r.status, text: await r.text() };
};
const run = `${CLIENT}-${process.pid}`;
const buyer = (order: string) => ({ order, name: "Sample Buyer",
  phone: "+971501234567", emirate: "dubai", address: "Villa 1, Al Wasl",
  email: "b@example.ae", qty_cake: "1" });
const uuid = (n: number) =>
  `${String(n).padStart(8, "0")}-0000-4000-8000-000000000000`;

say(`live run on ${(await one.db.query("select version() as v")).rows[0]!.v}`);

// 1 and 5: the public doors, no payment account
const c1 = `${run}-a`;
await saveSettings(one, c1, settings(undefined, 5));
const page = await call(one, c1, "book");
const start = /name="start" value="(\d+)"/.exec(page.text)![1]!;
const who = { name: "Sample Visitor", contact: "v@example.ae" };
const booked = await call(one, c1, "book", { start, ...who });
say(`\nbooking: ${booked.status}; "pay on arrival" shown: `
  + booked.text.includes("You pay on arrival"));
const shop = await call(two, c1, "shop");
say(`shop: ${shop.status}; "pay on delivery" shown: `
  + shop.text.includes("You pay on delivery"));
const ordered = await call(two, c1, "shop/order", buyer(uuid(1)));
say(`order: ${ordered.status}; on delivery: `
  + ordered.text.includes("You pay on delivery"));
const l = await ownerLists(one, c1);
say(`client's list: ${l.bookings.length} booking, ${l.orders.length} order `
  + `(${l.orders[0]!.payment}); payment door calls: ${bank.calls.length}`);
const mail = await one.db.query("select value from host_kv where area = "
  + "'outbox' and key like $1", [`%${c1}%`]);
say(`outbox: ${mail.rows.map((r) => {
  const v = JSON.parse(String(r.value));
  return `${v.reason}:${v.subject}`;
}).join(" | ")}`);

// 2: released after 30 minutes, late money goes back
const c2 = `${run}-b`;
await saveSettings(one, c2, settings("acct-client"));
await call(one, c2, "shop/order", buyer(uuid(2)));
const ref = (await ownerLists(one, c2)).orders[0]!.payRef!;
say(`\nonline order placed; sold out: ${(await call(two, c2, "shop")).text
  .includes("Sold out")}`);
clock += 29 * 60_000;
await commerceSweep(two, deps);
say(`29 min: ${(await ownerLists(one, c2)).orders[0]!.state}`);
clock += 60_000;
await commerceSweep(two, deps);
say(`30 min: ${(await ownerLists(one, c2)).orders[0]!.state}; sold out: `
  + (await call(two, c2, "shop")).text.includes("Sold out"));
bank.settle(ref, "paid");
await Promise.all([commerceSweep(one, deps), commerceSweep(two, deps)]);
say(`paid late, two sweeps at once: ${
  (await ownerLists(one, c2)).orders[0]!.state}; refunds asked: ${
  bank.calls.filter((c) => c.call === "refund").length}`);

// 4: two servers at the same moment
const ROUNDS = 25;
let doubled = 0, oversold = 0, won = 0, sold = 0;
for (let i = 0; i < ROUNDS; i++) {
  const c = `${run}-r${i}`;
  await saveSettings(one, c, settings());
  const got = await Promise.all([one, two, one, two].map((h) =>
    call(h, c, "book", { start, ...who })));
  const orders = await Promise.all([one, two, one, two].map((h, n) =>
    call(h, c, "shop/order", buyer(uuid(100 + i * 4 + n)))));
  const list = await ownerLists(one, c);
  const taken = got.filter((g) => g.status === 200).length;
  const made = orders.filter((o) => o.status === 200).length;
  won += taken; sold += made;
  if (taken > 1 || list.bookings.length > 1) doubled++;
  if (made > 1 || list.orders.length > 1) oversold++;
}
say(`\n${ROUNDS} rounds, 4 requests for one time over 2 hosts: `
  + `${won} booked, ${doubled} rounds doubled`);
say(`${ROUNDS} rounds, 4 orders for the last item over 2 hosts: `
  + `${sold} sold, ${oversold} rounds oversold`);
// 3: a calendar that keeps our booking id, whose replies are lost
const cal = recordedCalendar();
let lose = 1;
const flaky = { ...cal.port, remove: async (id: string) => {
  const r = await cal.port.remove(id);
  return lose-- > 0 ? { ok: false, reason: "no reply" } : r;
} };
const svc = (h: typeof one) => createBooking({ calendar: flaky,
  store: storedBookings(h.ports.store, `${run}-cal`),
  hours: { open, closed: [] }, now: () => clock, baseUrl: "https://x.ae" });
cal.loseReplies(1);
const held = await svc(one).book({ start: Number(start), ...who });
if (held.ok || held.code !== "hold") throw new Error("expected a hold");
await Promise.all([svc(one).retry(held.booking.id),
  svc(two).retry(held.booking.id)]);
say(`\nwrite's reply lost, then retried by 2 hosts: ${cal.events.size} `
  + "calendar entry");
const token = held.booking.token;
const first = await svc(one).cancel(token);
const again = await svc(two).cancel(token);
say(`cancel reply lost: ${first.ok ? "ok" : first.code}; asked again: `
  + `${again.ok ? "cancelled" : again.code}; entries left: ${
    cal.events.size}`);
await one.close(); await two.close();
process.exit(0);
