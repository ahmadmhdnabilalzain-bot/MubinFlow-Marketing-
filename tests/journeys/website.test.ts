// The website journey, from sign-up to the first concept run, on the
// real production wiring (LEDGER 4sy, 4re, 4rp, 4rn). Stand-ins: the
// payment provider's HTTP (Stripe answers a session; its events are
// signed with a test secret and pass the real verify), the mail port
// and the recorded model answers. A step the code cannot take today
// stops the journey with the step named and its open row.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingClientLine } from "../../packages/contract/src";
import { LANGS, signedPaid, Trail, type Lang } from "./kit";
<<<<<<< HEAD
import { answerList, confirmBrief, SECRET, signUp, world } from "./world";
import { briefChat } from "./website-wire";
import { CARD_COLOURS } from "./website-cards";
||||||| merged common ancestors
import { confirmBrief, SECRET, signUp, world } from "./world";
=======
import { SECRET, signUp, world } from "./world";
>>>>>>> origin/claude/w-fourth-join

describe.each(LANGS)("website journey (%s)", (lang: Lang) => {
  it("runs from sign-up to the concepts, or names the missing step",
    async () => {
      const t = new Trail("website", lang, "WEB-AR");
      const w = await world();
      const up = await signUp(w, "website");
      if (!up.order) throw new Error(up.refused?.message ?? "no order");
      const { client, order, job } = up as Required<typeof up>;
      expect(order.service).toBe("website");
      t.did("sign-up");
      // the whole list and the client's yes gate the payment
      const early = await w.s.flow.pay(client, order.id,
        { success: "/ok", cancel: "/no" });
      expect(early).toMatchObject({ ok: false,
<<<<<<< HEAD
        code: "list-not-complete" });
      await confirmBrief(w, client, job);
      t.did("readback-confirm");
      // the chat held and handed over: its signed intake opens the file
      const chat = await briefChat(w, client, order.id, lang,
        CARD_COLOURS);
      if (!chat.handed.ok) throw new Error(chat.handed.message);
      await answerList(w, client, order.id);
||||||| merged common ancestors
        code: "brief-not-confirmed" });
      await confirmBrief(w, client, job);
      t.did("readback-confirm");
=======
        code: "order-waits" });
      await saidYes(w, client, order);
      t.did("brief-yes");
>>>>>>> origin/claude/w-fourth-join
      const asked = await w.s.flow.pay(client, order.id,
        { success: "/ok", cancel: "/no" });
      if (!asked.ok) throw new Error(asked.message);
      const kept = (await w.s.book.order(client, order.id))!;
      const ev = signedPaid({ session: kept.session!, client,
        order: kept.id, amount: 250_000, secret: SECRET,
        nowMs: w.h.time.ms(), id: "web1" });
      // the paid unit opens this from the signed intake
      const file = path.join(w.ordersDir, client, "order.json");
      expect((await w.s.callback(ev.body, "t=1,v1=00")).ok).toBe(false);
      expect((await w.s.callback(ev.body, ev.header)).ok).toBe(true);
      expect((await w.s.book.order(client, order.id))?.state)
        .toBe("paid");
      t.did("payment-verified-event");
      for (const step of ["payment", "pick", "approve"]) {
        t.line(step, marketingClientLine(`order.step.${step}`));
      }
      await w.s.callback(ev.body, ev.header); // a repeat does nothing
      await w.round();
      const units = await w.db.query(
        "select state, result from queue_units where kind = $1",
        ["website-order-start"]);
      const text = JSON.stringify(units.rows);
      const on = JSON.parse(fs.readFileSync(file, "utf8")) as {
        payments?: { order: string; paid: boolean }[] };
      if (text.includes("notConnected") || !on.payments?.length) {
        t.stop("concepts-after-payment", "WEB-06",
          `the paid unit ran (${text.slice(0, 120)}) but the payment `
          + `is not on the order file (${JSON.stringify(on.payments)}): `
          + "applyPayments looks up files(client)[order id] and filesIn "
          + "keys the file by client");
      }
      t.did("concepts-after-payment");
      t.end();
    });
});

// The stretch the journey cannot reach today (WEB-06): the order file
// stood in as paid, the real port and job take it on. This proves the
// steps after the gap, so closing the gap makes the whole walk run.
import { orderJobs } from "../../packages/worker-service/src/website-order";
import { memoryRecords } from "../../packages/worker-service/src/records";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import { SERVICE_DEFAULTS }
  from "../../packages/worker-service/src/settings";
// @ts-expect-error plain module of the flow's tools
import { websiteOrderPort } from "../../tools/lib/website-order-port.mjs";
// @ts-expect-error plain module of the flow's tools
import { takeLockedPick } from "../../tools/lib/pick-lock.mjs";
import { saidYes } from "./signed-intake";

const paidOrder = (extra: object = {}) => ({ client: "c",
  brand: { kind: "existing" }, orderVersion: 1, orderId: "o-1",
  payments: [{ order: "o-1", paid: true }], signed: [], records: [],
  ...extra });

function rig(order: object) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "wj-")),
    "order.json");
  fs.writeFileSync(file, JSON.stringify(order));
  const calls: string[] = [];
  const flow = { main: async (argv: string[]) => { calls.push(argv[0]!); } };
  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders: websiteOrderPort("c", { c: file }, flow, false,
      {}) },
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } };
  const row = { id: "website-order", every: "order", hour: 0, what: "" };
  return { calls, records, file, tick: (at = "2026-12-21T04:00:00Z") =>
    orderJobs(e as never, row as never, "c", at, "Asia/Dubai") };
}

describe.each(LANGS)("website stretch after payment (%s)", (lang: Lang) => {
  it("the first automatic step runs at once and the client is told",
    async () => {
      const r = rig(paidOrder());
      const ran = await r.tick();
      expect(ran.length).toBeGreaterThan(0);
      const msgs = await queuedMessages(r.records, "c");
      expect(msgs.length).toBeGreaterThan(0);
      const m = msgs[0]!;
      expect(typeof m[lang]).toBe("string");
      expect(m[lang]!.length).toBeGreaterThan(0);
    });
  it("the pick joins the order at once: no change window (4yc)", () => {
    const o = paidOrder();
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pk-")),
      "order.json");
    fs.writeFileSync(file, JSON.stringify(o));
    const rec = { client: "c", jobNumber: "J1", pick: "i3",
      order: ["i3", "i1", "i2", "i4", "i5"], comments: "", by: {
        name: "Noor", role: "client" }, firstAt: "2026-12-21T08:00:00.000Z",
      lockedAt: "2026-12-21T08:00:00.000Z", changes: 0,
      at: "2026-12-21T08:00:00.000Z" };
    const at = takeLockedPick(file, rec, "2026-12-21T08:00:00.000Z");
    expect(at.status).not.toBe("waiting");
  });
});
