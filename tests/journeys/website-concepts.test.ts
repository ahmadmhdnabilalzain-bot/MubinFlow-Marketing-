// The website journey's stretch that WEB-06 left open (LEDGER 4sy,
// 4re, 4rp): sign-up, the brief confirmed, payment by a SIGNED event
// (the real verify; a forged one moves nothing), then the concept step,
// for an order whose real id is never the client's. Stand-ins: Stripe's
// session answer, and the flow's `main`, which records the step it was
// asked for instead of making a concept (no model call, no spend).
// Arabic is asserted as it stands today: the English line stands in
// until the `order` group passes the Arabic gate (row WEB-AR). That is
// a named gap, not a pass of the Arabic: when the group is gated the
// same test then requires real Arabic.
// @ts-expect-error plain module of the flow's tools
import { allowance } from "../../tools/lib/website-steps.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingClientArabicShown } from "../../packages/contract/src";
import {
  filesIn, loadTools, machinesOf, orderStarter,
} from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import { ARABIC, isHeldLine, LANGS, signedPaid, type Lang } from "./kit";
<<<<<<< HEAD
import { answerList, confirmBrief, SECRET, signUp, world } from "./world";
||||||| merged common ancestors
import { confirmBrief, SECRET, signUp, world } from "./world";
=======
import { SECRET, signUp, world } from "./world";
import { saidYes } from "./signed-intake";
>>>>>>> origin/claude/w-fourth-join

describe.each(LANGS)("website concepts after payment (%s)", (lang: Lang) => {
  it("a signed paid event puts the payment on the order's file and the "
    + "concept step runs, never before", async () => {
    const w = await world();
    const up = await signUp(w, "website");
    if (!up.order) throw new Error(up.refused?.message ?? "no order");
    const { client, order, job } = up as Required<typeof up>;
    expect(order.id).not.toBe(client); // a real order id
<<<<<<< HEAD
    await confirmBrief(w, client, job);
    await answerList(w, client, order.id);
||||||| merged common ancestors
    await confirmBrief(w, client, job);
=======
    await saidYes(w, client, order);
>>>>>>> origin/claude/w-fourth-join
    const asked = await w.s.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    if (!asked.ok) throw new Error(asked.message);
    const kept = (await w.s.book.order(client, order.id))!;
    const ev = signedPaid({ session: kept.session!, client,
      order: kept.id, amount: 250_000, secret: SECRET,
      nowMs: w.h.time.ms(), id: "wc1" });
    // the order file as the flow leaves it before the concept: keyed by
    // the client's folder, carrying the real order id
    const dir = path.join(w.ordersDir, client);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "order.json");
    fs.writeFileSync(file, JSON.stringify({ client, job: "client",
      jobNumber: job, orderId: order.id, pictures: 5, shortlist: ["a",
        "b", "c", "d", "e"], brand: { kind: "existing" }, orderVersion: 1,
      signed: ["floor-guidelines", "council-record"],
      records: [{ artifact: "council-record" }] }));
    const asks: string[][] = [];
    const wiring = { env: {}, order: { files: filesIn(w.ordersDir),
      tools: (await loadTools())!, makers: {},
      flow: { main: async (a: string[]) => { asks.push(a); } } } };
    w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring, "j")));
    // forged: nothing moves
    expect((await w.s.callback(ev.body, "t=1,v1=00")).ok).toBe(false);
    await w.round();
    expect(asks).toEqual([]);
    expect(JSON.parse(fs.readFileSync(file, "utf8")).payments)
      .toBeUndefined();
    // verified: the payment reaches the file and the concept runs once
    expect((await w.s.callback(ev.body, ev.header)).ok).toBe(true);
    await w.s.callback(ev.body, ev.header); // a repeat does nothing
    await w.round();
    const on = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(on.payments).toHaveLength(1);
    expect(on.payments[0]).toMatchObject({ order: order.id, paid: true });
    // LEDGER 4tr holds visual making until the owner's word: while the
    // hold stands the concept step is refused by the pre-make gate and
    // nothing is made (a held gate, not a bug); once it lifts the
    // concept must run once, at once
    const held = allowance(on, "website-concept");
    if (!held.ok && /premake: 4tr/.test(held.reason ?? "")) {
      expect(asks).toEqual([]);
    } else {
      expect(asks.map((a) => a[2])).toEqual(["website-concept"]);
    }
    // the client is told, in this language as the store serves it
    const said = await queuedMessages(pgRecords(w.db, w.h.time.iso),
      client);
    expect(said.length).toBeGreaterThan(0);
    for (const m of said) {
      expect(m[lang].length).toBeGreaterThan(5);
      if (lang === "en") expect(m.en).not.toMatch(ARABIC);
      // the app's own rule: a held line (4wa) is English even in a
      // gated group
      else if (marketingClientArabicShown("order") && !isHeldLine(m.en)) {
        expect(m.ar).toMatch(ARABIC);
      } else {
        // the true current behaviour, named as the gap WEB-AR: the
        // English stands in until the group or the line passes
        expect(m.ar).toBe(m.en);
        expect(m.ar).not.toMatch(ARABIC);
      }
    }
  });
});
