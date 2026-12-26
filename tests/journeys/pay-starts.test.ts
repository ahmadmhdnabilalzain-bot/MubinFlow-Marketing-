// After the signed payment event an order starts by itself (LEDGER 5dw):
// the client is asked for nothing before the first made step. Chat, the
// yes to the whole brief, payment, start, all on the production door.
// Search is not here: this host joins no search machine.
import { describe, expect, it, vi } from "vitest";
import { logoEvents, queuedMessages } from "../../packages/worker-service/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { marketingFixture } from
  "../../packages/marketing/src/marketing";
import { handInAdFiles } from "./ad-files";
import { recordedPlatform } from "./ads-drive";
import { signedPaid } from "./kit";
import { clientYes, signedChat, walkBrief } from "./signed-intake";
import { openAsApp, SECRET, signUp, world, type World } from "./world";

const SERVICES = ["website", "logo-identity", "organic-social",
  "paid-social"] as const;

async function toTheLink(w: World, service: (typeof SERVICES)[number]) {
  const up = await signUp(w, service);
  if (!up.order) throw new Error("refused");
  await openAsApp(w, up.client);
  await w.h.ports.store.create(up.client, "content-choice",
    { ...marketingFixture("content-choice"), client: up.client } as never);
  if (service === "paid-social") {
    await handInAdFiles(w, up.client, ["meta"]);
  }
  await signedChat(w, up.client, up.order.id, service);
  await walkBrief(w, up.client);
  const briefs = await w.h.ports.store.list(up.client, "document",
    (d) => d.envelope.artifact === "client-brief"
      && d.envelope.status === "signed-off");
  if (!briefs.ok) throw new Error(briefs.message);
  for (const r of briefs.records) {
    await clientYes(w, up.client, r.record.envelope.version);
  }
  const asked = await w.s.flow.pay(up.client, up.order.id,
    { success: "/ok", cancel: "/no" });
  expect(asked.ok, JSON.stringify(asked)).toBe(true);
  return { client: up.client, order: up.order.id };
}

async function pay(w: World, client: string, order: string) {
  const kept = (await w.s.book.order(client, order))!;
  const ev = signedPaid({ session: kept.session!, client, order,
    amount: (kept.grossFils ?? kept.netFils) - (kept.creditFils ?? 0),
    secret: SECRET, nowMs: w.h.time.ms(), id: `j-${order}` });
  expect((await w.s.callback(ev.body, ev.header)).ok).toBe(true);
}

describe("payment, then the start by itself", () => {
  it.each(SERVICES)("%s", async (service) => {
    const w = await world({ freshSessions: true,
      social: service === "organic-social",
      ads: recordedPlatform().seams });
    const { client, order } = await toTheLink(w, service);
    const errors: string[] = [];
    const spy = vi.spyOn(console, "error")
      .mockImplementation((e) => { errors.push(String(e)); });
    const from = Date.now();
    await pay(w, client, order);
    await w.round();
    if (service === "logo-identity") await w.round();
    const ms = Date.now() - from;
    spy.mockRestore();
    const unit = await w.db.query("select result from queue_units "
      + "where kind = 'website-order-start'");
    expect(JSON.stringify(unit.rows)).toContain(`"started":"${order}"`);
    expect(errors.join("\n")).not.toMatch(/order .*(brief|language)/);
    const told = (await queuedMessages(pgRecords(w.db, w.h.time.iso),
      client)).map((m) => m.en).join("\n");
    if (service === "logo-identity") {
      // their turn is only the pick among designs already made
      const done = (await logoEvents(pgRecords(w.db, w.h.time.iso))
        .list(client, order)).map((e) => e.kind);
      process.stdout.write(`EV ${JSON.stringify(done)} ${told}\n`);
      expect(done).toContain("routes");
      expect(done).not.toContain("picked");
    } else expect(told).not.toMatch(/your turn|take the next step/i);
    // the stand-in run: stated at most a minute, payment to start
    expect(ms).toBeLessThan(60_000);
    process.stdout.write(`pay-starts ${service}: ${ms} ms\n`);
    await w.h.close();
  }, 120_000);
});
