// A paid website order that cannot be opened: the account manager has one
// row that says which order, what is missing and who does what, is told
// again while nobody acts, and the row closes when the order opens.
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { filesIn } from "../src";
import { CLIENT, hand } from "./kit";
import { world } from "./order-world";
import "../../../tools/lib/gate-testkit.mjs";

it("keeps a row for a paid order with no signed intake", async () => {
  const clock = hand();
  const w = await world("website", (dir, tools) => ({ env: {
    MARKETING_ORDERS_DIR: dir }, order: { files: filesIn(dir), tools,
    flow: { main: async () => undefined }, makers: {} } }),
  { now: clock });
  const sent: string[] = [];
  const put = w.h.ports.notify.put.bind(w.h.ports.notify);
  w.h.ports.notify.put = async (client, n) => {
    sent.push((n as { refersTo: string[] }).refersTo.join(" "));
    return put(client, n);
  };
  expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
  await w.round();
  const rows = async () => {
    const l = await w.h.ports.store.list(CLIENT, "alarm", () => true);
    return (l.ok ? l.records : []).map((x) => x.record)
      .filter((a) => a.subject.includes(w.order));
  };
  expect(await rows()).toHaveLength(1);
  expect((await rows())[0]).toMatchObject({ owner: "account-manager",
    shelf: "run" });
  for (const word of [w.order, "PAID", "signed intake",
    "account manager"]) expect((await rows())[0]!.figures).toContain(word);
  const told = () => sent.filter((k) =>
    k.includes(w.order.toLowerCase())).length;
  const before = told();
  clock.add(26 * 3_600_000);
  await w.round();
  await w.round();
  expect(told()).toBeGreaterThan(before);
  expect(await rows()).toHaveLength(1);
  // "I will chase it" rests the row a day, never for good
  const [row] = await rows();
  expect(await marketingAnswerAlarm(w.h.ports.store, CLIENT, row!.kind,
    row!.subject, w.h.time.iso(), "account-manager",
    { kind: "reason", words: "I will chase it" }))
    .toMatchObject({ ok: true });
  const rested = told();
  const day = async () => {
    clock.add(25 * 3_600_000);
    await w.round();
    await w.round();
  };
  clock.add(3 * 3_600_000);
  await w.round();
  expect(told()).toBe(rested);
  let had = rested;
  for (let n = 0; n < 5; n += 1) {
    await day();
    expect(told()).toBeGreaterThan(had);
    had = told();
    const [now] = await rows();
    expect(now!.answer).toBeUndefined();
    expect(now!.figures).toContain("I will chase it");
    expect(now!.figures).toMatch(/\d+ days?/);
  }
  expect(await rows()).toHaveLength(1);
  // another reason: the open row reads as things are now
  const get = w.h.ports.store.get.bind(w.h.ports.store);
  w.h.ports.store.get = (async (c: string, kind: string, key: string) =>
    kind === "intake-chat"
      ? { ok: true, version: 1, record: { order: w.order,
        signedRef: "intake-ref" } }
      : get(c, kind as never, key)) as never;
  w.h.ports.files.read = async () => ({ ok: false, code: "not-found",
    message: "the signed intake cannot be read" }) as never;
  await day();
  expect((await rows())[0]!.figures).toContain("cannot be read");
  expect((await rows())[0]!.figures).toContain("I will chase it");
  w.h.ports.store.get = get;
  // the order's file now stands: the next try finds it and it starts
  const file = path.join(w.dir, CLIENT, "order.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ client: CLIENT, job: "client",
    orderId: w.order, pictures: 5, brand: { kind: "existing" },
    orderVersion: 1, payments: [] }));
  clock.add(26 * 3_600_000);
  await w.round();
  await w.round();
  expect((await rows())[0]!.closedAt).toBeDefined();
  await w.h.close();
}, 120_000);

it("keeps the same row when the flow refuses to open it", async () => {
  const w = await world("website", (dir, tools) => ({ env: {
    MARKETING_ORDERS_DIR: dir }, order: { files: filesIn(dir), tools,
    flow: { main: async () => {
      console.log("REFUSED order number taken");
      process.exitCode = 1;
    } }, makers: {} } }), { now: hand() });
  expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
  // the signed intake is there: only the flow stands in the way
  const get = w.h.ports.store.get.bind(w.h.ports.store);
  w.h.ports.store.get = (async (c: string, kind: string, key: string) =>
    kind === "intake-chat"
      ? { ok: true, version: 1, record: { order: w.order,
        signedRef: "intake-ref" } }
      : get(c, kind as never, key)) as never;
  w.h.ports.files.read = async () => ({ ok: true,
    bytes: Buffer.from("{}") });
  await w.round();
  const l = await w.h.ports.store.list(CLIENT, "alarm", () => true);
  const rows = (l.ok ? l.records : []).map((x) => x.record)
    .filter((a) => a.subject === `order-open ${w.order}`);
  expect(rows).toHaveLength(1);
  for (const word of ["PAID", "order number taken", "account manager"]) {
    expect(rows[0]!.figures).toContain(word);
  }
  await w.h.close();
}, 120_000);
