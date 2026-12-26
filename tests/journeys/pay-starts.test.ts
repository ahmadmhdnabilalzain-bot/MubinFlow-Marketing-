// After the signed payment event an order starts by itself (LEDGER 5dw):
// the client is asked for nothing before the first made step. Chat, the
// yes to the whole brief, payment, start, all on the production door.
// Timed on the production worker loop. Search is not here: this host
// joins no search machine.
import { describe, expect, it } from "vitest";
import { logoEvents, queuedMessages } from "../../packages/worker-service/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { marketingFixture } from
  "../../packages/marketing/src/marketing";
import { serveWorker } from "../../packages/host-prod/src/worker";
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

/** The most we state from the payment event to the start, and to the
 * first maker's call where this host has a maker (stand-ins: no model
 * time is in it). */
const AT_MOST_MS = 60_000;
/** This host has no website maker; an ads order starts from the files
 * the client handed over. */
const MAKER: Record<string, string> = { "logo-identity": "logo.run",
  "organic-social": "social.makePlan" };

/** Names every call of a maker port, in place: the start unit and the
 * worker's passes hold the same objects. */
function watch(label: string, o: any, called: (name: string) => void) {
  for (const k of Object.keys(o ?? {})) {
    const f = o[k];
    if (typeof f === "function") {
      o[k] = (...a: unknown[]) => (called(`${label}.${k}`), f.apply(o, a));
    }
  }
}

describe("payment, then the start by itself", () => {
  it.each(SERVICES)("%s", async (service) => {
    const w = await world({ freshSessions: true,
      social: service === "organic-social",
      ads: recordedPlatform().seams });
    const { client, order } = await toTheLink(w, service);
    // the yes stands on the order itself, not only on the chat
    expect((await w.s.book.order(client, order))?.briefYes?.hash)
      .toMatch(/^[0-9a-f]{64}$/);
    const calls = new Map<string, number>();
    let from = 0;
    const called = (name: string) => {
      if (from && !calls.has(name)) calls.set(name, Date.now() - from);
    };
    const wiring: any = w.wiring;
    watch("logo", wiring.jobs?.logoOrders, called);
    watch("social", wiring.social, called);
    const started = async () => JSON.stringify((await w.db.query(
      "select result from queue_units where kind = 'website-order-start'"))
      .rows).includes(`"started":"${order}"`);
    const made = async () => service !== "logo-identity"
      || (await logoEvents(pgRecords(w.db, w.h.time.iso))
        .list(client, order)).some((e) => e.kind === "routes");
    const maker = MAKER[service];
    const stop = new AbortController();
    const running = serveWorker(w.h, stop.signal, { wiring: w.wiring });
    from = Date.now();
    await pay(w, client, order);
    let startMs = 0;
    while (Date.now() - from < AT_MOST_MS) {
      if (!startMs && await started()) startMs = Date.now() - from;
      if (startMs && (!maker || calls.has(maker)) && await made()) break;
      await new Promise((r) => setTimeout(r, 25));
    }
    stop.abort();
    await running;
    expect(startMs, "started").toBeGreaterThan(0);
    if (maker) expect(calls.get(maker), maker).toBeLessThan(AT_MOST_MS);
    expect(await made()).toBe(true);
    // the yes and the payment stand for level 1: nobody approved a plan
    const sw = await w.h.ports.store.get(client, "switch", client);
    expect(sw.ok && sw.record).toMatchObject({ planApproved: true,
      level: 1 });
    const told = (await queuedMessages(pgRecords(w.db, w.h.time.iso),
      client)).map((m) => m.en).join("\n");
    if (service === "logo-identity") {
      // their turn is only the pick among designs already made
      expect((await logoEvents(pgRecords(w.db, w.h.time.iso))
        .list(client, order)).map((e) => e.kind)).not.toContain("picked");
    } else expect(told).not.toMatch(/your turn|take the next step/i);
    process.stdout.write(`pay-starts ${service}: started ${startMs} ms`
      + `${maker ? `, ${maker} ${calls.get(maker)} ms` : ""}\n`);
    await w.h.close();
  }, 150_000);
});
