// One day of a shop and one of a booking client, through the public
// doors on PGlite. With COMMERCE_PROOF set the day is written there.
import { appendFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clientOrderAct } from "../src";
import { buyer, CLIENT, HOUR, who, world } from "./commerce-kit";

const out: string[] = [];
const say = (s: string) => out.push(s);
const path = (text: string) => /https:\S+\/confirm\/\S+/.exec(text)![0]
  .split(`/site/${CLIENT}/`)[1]!;

it("a shop's day", async () => {
  const w = await world({}, { stock: 3 });
  say("\nA day of a shop (PGlite), 3 cakes, no payment account");
  const a = buyer({ qty_cake: "2" });
  await w.call("shop/order", a);
  await w.call(path((await w.mail())[0]!.en), { x: "1" });
  say("09:00 order of 2, confirmed by the mailed link");
  const b = buyer({ phone: "+971502222222", email: "",
    address: "Flat 2, Deira" });
  await w.call("shop/order", b, "8.8.8.8");
  say("10:00 order of 1 by phone only, not confirmed");
  expect((await w.call("shop")).text).toContain("Sold out");
  say("10:05 the shop page says Sold out");
  await clientOrderAct(w.h, CLIENT, a.order, "delivered");
  w.now.add(25 * HOUR);
  await w.sweep();
  const states = (await w.lists()).orders.map((o) => o.state).sort();
  expect(states).toEqual(["cancelled", "fulfilled"]);
  say("next day: first delivered, the other lapsed");
  expect((await w.call("shop")).text).toContain('max="1"');
  say("shop page: 1 left");
});

it("a booking client's day", async () => {
  const w = await world();
  say("\nA day of a booking client (PGlite), one-hour visits");
  const s = await w.slots();
  await w.call("book", { start: s[0]!, ...who });
  await w.call(path((await w.mail())[0]!.en), { x: "1" });
  say("booked and confirmed by the mailed link");
  expect((await w.call("book", { start: s[0]!, name: "Other",
    contact: "0503334444" }, "8.8.8.8")).status).toBe(409);
  say("a second visitor is refused the same time");
  const token = (await w.lists()).bookings[0]!.token;
  await w.call(`booking/${token}/change`, { start: s[1]! });
  await w.call(`booking/${token}/cancel`, { x: "1" });
  const subjects = (await w.mail()).filter((m) => m.to === who.contact)
    .map((m) => m.subject);
  expect(subjects).toHaveLength(3);
  say(`moved, then cancelled; mails: ${subjects.join(" | ")}`);
  const to = process.env.COMMERCE_PROOF;
  if (to) appendFileSync(to, `${out.join("\n")}\n`);
});
