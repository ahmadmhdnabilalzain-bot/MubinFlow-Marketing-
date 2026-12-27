// Silence refused: a client whose licence is unsure, an action that
// spends money. Neither is released by the rule, whatever the hours.
import { expect } from "vitest";
import { marketingPayloadHash } from "@payroll/contract";
import { openService } from "./figures";
import { enterPiece, stateVerdict } from "./pieces";
import type { Road } from "./road";
import { takeUp, twoWorkers } from "./steps-pieces";

const ID = "00000000-0000-4000-8000-";

async function shown(r: Road, id: string) {
  const q: any = await r.w.services.queue.list({ session: r.session,
    client: r.client });
  return q.entries.find((e: any) => e.id === id);
}

/** A piece of a client whose licence is unsure waits for a person. */
async function unsure(r: Road) {
  const { w, client } = r;
  await stateVerdict(w, client, "unsure");
  const p = await enterPiece(w, client, { n: 40, platform: "x",
    kind: "text", slot: "slot-40", media: [], words: "A word at noon.",
    dueAt: new Date(w.time.ms() + 3_600_000).toISOString() });
  const e = await shown(r, p.action.id);
  expect(e.prepared.silence).toMatchObject({ releases: false,
    why: "person-releases" });
  return p;
}

async function unsureAfter(r: Road, p: { action: { id: string } }) {
  const { w, client } = r;
  await twoWorkers(r, "due-u");
  const a: any = await w.ports.store.get(client, "action", p.action.id);
  expect(["held", "stored"]).toContain(a.record.state);
  expect(a.record.allowedBy).toEqual({ by: "awaiting",
    person: "client" });
  const back: any = await w.services.changes.ask({ session: r.session,
    client, id: `${ID}0000000000f2`, about: { type: "piece",
      action: p.action.id }, wordsData: "Not now." });
  expect(back.ok, JSON.stringify(back)).toBe(true);
  await takeUp(r, `${ID}0000000000f2`);
  await stateVerdict(w, client, "not-regulated");
}

/** An action that spends money is never released by silence. */
async function spending(r: Road) {
  const { w, client } = r;
  const hash = marketingPayloadHash("post", { id: "x" } as never);
  const act = { id: `${ID}000000c00501`, client, agent: "creative-director",
    classId: "run-creative-in-paid", platform: "instagram",
    item: { type: "campaign", id: `${ID}000000c00502` },
    carriesArabic: false, amount: "10.00", payload: { type: "boost",
      ref: `${ID}000000c00503`, hash },
    dueAt: new Date(w.time.ms() + 3_600_000).toISOString(),
    notAfter: new Date(w.time.ms() + 96 * 3_600_000).toISOString(),
    idempotencyKey: "road-paid-1", shownAt: w.time.iso(),
    allowedBy: { by: "awaiting", person: "client" }, state: "held",
    attempts: 0 };
  const made = await w.ports.store.create(client, "action", act as never);
  expect(made.ok, JSON.stringify(made)).toBe(true);
  return act;
}

async function spendingAfter(r: Road, act: { id: string }) {
  const { w, client } = r;
  const a: any = await w.ports.store.get(client, "action", act.id);
  expect(a.record.allowedBy).toEqual({ by: "awaiting", person: "client" });
  const put = await w.ports.store.replace(client, "action",
    { ...a.record, state: "cancelled" }, a.version);
  expect(put.ok).toBe(true);
}

export async function silenceRefused(r: Road) {
  const { w } = r;
  const svc = openService(w);
  const before = r.x.log.xPosts.length;
  const p = await unsure(r);
  const act = await spending(r);
  w.time.advanceHours(49);
  r.clock.metaMs = w.time.ms();
  expect((await svc.tick()).pieces).toEqual([]);
  await unsureAfter(r, p);
  await spendingAfter(r, act);
  expect(r.x.log.xPosts).toHaveLength(before);
  // the same clock as before the step, for the days that follow
  w.time.advanceHours(1);
  r.acct.add("Silence refused", "A piece of a client whose licence is "
    + "unsure, and an action that spends money, were left unanswered "
    + "past the client's hours: neither was released by the rule, and "
    + "nothing was sent.", { sent: r.x.log.xPosts.length - before });
}
