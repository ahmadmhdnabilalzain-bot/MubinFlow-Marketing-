// Steps 4 to 7: the client is opened and studied, orders the social
// package, says yes once to the whole brief, pays, and the owner answers
// what waits until the calendar is released.
import { expect } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import {
  marketingBriefHash, marketingFixture, marketingRecordPaidYes,
} from "@payroll/marketing/marketing";
import { marketingYesOnOrder }
  from "../../marketing/src/marketing/services/intake-chat-yes";
import { socialFormRecords, writeSocialForm }
  from "../../host-prod/src/social-form";
import { completeList } from "../../signup/tests/list-kit";
import { decide } from "./decide";
import { standInFloor } from "./floor-stand";
import type { Road } from "./road";

export const SERVICE = "organic-social";

/** The orchestrator again and again until a walk runs nothing. */
export async function walk(r: Road, rounds = 40) {
  let ran = 0;
  for (let i = 0; i < rounds; i += 1) {
    const x = await r.w.orchestrator("road-owner", { maxRuns: 2000 })
      .runClient({
      client: r.client, period: r.period });
    if (!x.ok) throw new Error(x.message);
    ran += x.walk.ran.length;
    r.waiting = x.walk.waiting;
    if (x.walk.ran.length === 0 && !x.walk.skipped) break;
  }
  return ran;
}

const name = (s: any) => `${s.kind} ${s.artifact} v${s.version}`;

/** What the client's owner decides for each step that waits. */
export async function answerOwner(r: Road) {
  const out: string[] = [];
  const d = { client: r.client, period: r.period };
  for (const st of r.waiting) {
    const x = st.kind === "client-approve" ? { kind: "approve-document",
        artifact: st.artifact, version: st.version,
        ...(st.key ? { key: st.key } : {}) }
        : st.kind === "release" ? { kind: "release-document",
          artifact: st.artifact, version: st.version,
          ...(st.key ? { key: st.key } : {}) } : null;
    if (!x) { out.push(`not for the owner: ${name(st)}`); continue; }
    let a: any = await decide(r.w, d, r.session, r.waiting, x);
    // refused until the floor has passed it; then judged and asked again
    if (!a.ok && /floor of the whole list/.test(a.message ?? "")
      && await standInFloor(r.w, r.client, st)) {
      r.floored.push(name(st));
      a = await decide(r.w, d, r.session, r.waiting, x);
    }
    expect(a, `${x.kind} ${name(st)}: ${a.message}`).toMatchObject({
      ok: true });
    out.push(`${x.kind} ${st.artifact} v${st.version}`);
  }
  return out;
}

/** The fixture's cost table, with each figure the operator sets as
 * their own: a demonstration figure prices no real client. */
function operatorCosts(r: Road) {
  const table: any = marketingFixture("cost-table");
  for (const row of table.rows) {
    for (const p of row.parts) {
      if (p.basis !== "demonstration") continue;
      p.basis = "setting";
      p.asOf = r.w.time.iso().slice(0, 10);
      p.source = "the operator's own figure (made up for the road)";
    }
  }
  return table;
}

export async function openAndStudy(r: Road) {
  // the walk needs a priced client: the operator sets the cost table
  // (the demonstration figures stand in for a real operator's)
  const set: any = await r.w.h.operator.costTable({ userId: "u-op",
    name: "Operator", role: "operator" }, operatorCosts(r));
  expect(set.ok, JSON.stringify(set)).toBe(true);
  const o: any = await r.w.services.openClient(r.client, r.owner);
  expect(o.ok, JSON.stringify(o)).toBe(true);
  r.acct.add("Open the client", "The operator set the cost table, and the "
    + "host opened the client: its switch and a copy of the operator's "
    + "tables.", { client: r.client, already: o.already });
  const d = await r.w.services.intake.saveDetails({ session: r.session,
    client: r.client, website: "https://rimal.example/", socialLinks: [{
      platform: "instagram", url: "https://instagram.example/rimal" }] });
  expect(d, JSON.stringify(d)).toMatchObject({ ok: true });
  const ran = await walk(r);
  expect(ran).toBeGreaterThan(10);
  const names = r.waiting.map(name);
  expect(names).toContain("client-approve client-brief v1");
  // the study's own documents, and nothing more is made before the
  // money (5dw)
  const made: any = await r.w.ports.store.list(r.client, "document");
  expect(made.records.map((x: any) => x.record.envelope).map(
    (e: any) => `${e.artifact} ${e.status}`).sort()).toEqual([
    "arabic-brand-sheet", "brand-guidelines", "client-brief",
    "content-pillars", "marketing-strategy", "research-dossier",
  ].map((a) => `${a} signed-off`));
  const units = await r.w.h.db.query("select state, count(*)::int as n "
    + "from queue_units where kind = 'agent-run' group by state");
  r.acct.add("Study", `${ran} agent runs, each a unit of the queue, `
    + "made the brief, the dossier, the guidelines and the "
    + "strategy; no plan or recommendation waits on the client.",
  { waiting: names, units: units.rows });
}

async function answerLogo(r: Road) {
  const store = r.w.h.ports.store;
  const key = marketingChatKey(r.client, SERVICE);
  const had = await store.get(r.client, "intake-chat", key);
  if (!had.ok) throw new Error(had.message);
  const st: any = { ...had.record, floor: { ...had.record.floor,
    logoFiles: { value: "the logo file is attached",
      at: r.w.time.iso(), said: "0" } } };
  st.briefYes = { ...st.briefYes, hash: marketingBriefHash(st) };
  const kept = await store.replace(r.client, "intake-chat", st,
    had.version);
  if (!kept.ok) throw new Error(kept.message);
  return st;
}

/** A month of the social package ordered, with its short form. */
export async function orderMonth(r: Road, start: string) {
  const { s, w } = r;
  const c = await s.flow.choose(r.client, { start, month: true }, SERVICE);
  if (!c.ok) throw new Error(`${c.code}: ${c.message}`);
  r.order = c.order.id;
  const form = await writeSocialForm(socialFormRecords(w.h)!, r.client,
    r.order, { platforms: [{ platform: "instagram", handle: "rimalcafe" }],
      goal: "enquiries", package: 1 } as never);
  expect(form, JSON.stringify(form)).toMatchObject({ ok: true });
  await s.flow.stampPackage(r.client, r.order, 1);
  return c.order;
}

/** The one checklist chat of the service and the client's one yes to
 * the whole brief, both kept on the order. */
export async function sayYes(r: Road) {
  const { s, w } = r;
  await completeList(w.h.ports.store, r.client, r.order, SERVICE);
  // in that chat: they bring their own logo (4lu)
  const chat = await answerLogo(r);
  expect(await marketingYesOnOrder(w.h.ports.store, r.client, r.order, {
    at: w.time.iso(), by: r.owner!.userId,
    hash: marketingBriefHash(chat) })).toBe(true);
  expect(await s.flow.payState(r.client, r.order))
    .toMatchObject({ ok: true });
}

export async function orderAndSayYes(r: Road) {
  await orderMonth(r, r.period.slice(0, 10));
  // no money is taken while the logo is not answered (4lu, 5dp)
  expect(await r.s.flow.payState(r.client, r.order))
    .toMatchObject({ ok: false, code: "order-waits" });
  await sayYes(r);
  r.acct.add("Order and yes", "The client picked the social package of 12 "
    + "posts, answered its one checklist chat and said yes once to the "
    + "whole brief.", { order: r.order });
}

/** The hosted page for the order, the provider's call-back through the
 * queue, and the yes recorded as paid. */
export async function payOnPage(r: Road, id: string) {
  const { s, w } = r;
  const o = (await s.book.order(r.client, r.order))!;
  const p: any = await s.flow.pay(r.client, o.id, {
    success: "https://x.test/ok", cancel: "https://x.test/no" });
  expect(p.ok, JSON.stringify(p)).toBe(true);
  expect((await s.spend(r.client)).ok).toBe(false);
  const placed = await s.book.order(r.client, o.id);
  const ev = r.stripe.event({ session: placed!.session!, client: r.client,
    period: o.id, amount: placed!.grossFils, id }, w.time.ms());
  const u = await w.h.queue.enqueue({ client: r.client, kind:
    "payment-callback", key: id, payload: ev });
  const done = await w.waitUnit(u.unit.id);
  expect(done.state, JSON.stringify(done)).toBe("done");
  expect(await s.spend(r.client)).toMatchObject({ ok: true });
  // the order runner's own act at the start (level 1): this road joins
  // no runner
  expect(await marketingRecordPaidYes(w.h.ports.store,
    { client: r.client, order: o.id, at: w.time.iso() }))
    .toEqual({ ok: true });
  return { placed: placed!, unit: u.unit, event: ev };
}

export async function payOrder(r: Road) {
  const { s, w } = r;
  const { placed, unit, event } = await payOnPage(r, "evt_road_1");
  const o = { id: r.order };
  // the same call-back again: the same key, so the same unit
  const again = await w.h.queue.enqueue({ client: r.client, kind:
    "payment-callback", key: "evt_road_1", payload: event });
  expect(again.unit.id).toBe(unit.id);
  const invs = await s.book.invoices(r.client);
  expect(invs).toHaveLength(1);
  // the work starts by itself: the payment put the order's start unit
  const start = await w.h.db.query("select count(*)::int as n from "
    + "queue_units where unique_key = $1", [`order:${o.id}`]);
  expect(start.rows[0]!["n"]).toBe(1);
  r.acct.add("Payment", "The client paid on the hosted page; the "
    + "provider's call-back went through the queue once, an invoice was "
    + "numbered and the order's work was queued by itself.",
  { order: o.id, grossFils: placed.grossFils, invoice: invs[0]!.number });
}

/** The owner answers, round by round, until nothing waits. */
export async function answerUntilPlanned(r: Road) {
  const rounds: string[][] = [];
  await walk(r);
  for (let i = 0; i < 12; i += 1) {
    const said = await answerOwner(r);
    rounds.push(said);
    await walk(r);
    if (said.length === 0) break;
  }
  return rounds.flat();
}

export async function answerUntilCalendar(r: Road) {
  const rounds: string[][] = [];
  // the one yes stands on the brief: nothing about it is asked again
  await walk(r);
  const asked = () => r.waiting.map(name).filter((n) =>
    /^release (client-brief|marketing-strategy) /.test(n)
    || n.includes(" client-brief "));
  expect(asked()).toEqual([]);
  for (let i = 0; i < 12; i += 1) {
    const said = await answerOwner(r);
    rounds.push(said);
    await walk(r);
    if (said.length === 0) break;
  }
  const docs = await r.w.ports.store.list(r.client, "document");
  const by = new Map<string, string>();
  for (const x of docs.ok ? docs.records : []) {
    by.set(x.record.envelope.artifact, x.record.envelope.status);
  }
  expect(by.get("content-calendar")).toBe("released");
  // the one yes is the client's: no plan paper is released (5dq)
  expect(by.get("client-brief")).toBe("signed-off");
  expect(by.get("marketing-strategy")).toBe("signed-off");
  expect(asked()).toEqual([]);
  const sw: any = await r.w.ports.store.get(r.client, "switch", r.client);
  expect(sw.record).toMatchObject({ planApproved: true, level: 1 });
  r.acct.add("The plan and the calendar", `${rounds.flat().length} `
    + "decisions of the owner over " + `${rounds.length} rounds; the `
    + "plan is in force at level 1 and the month's calendar is "
    + "released.", { decisions: rounds.flat() });
}
