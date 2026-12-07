// Steps 4 to 7: the client is opened, studied, chooses a tier, pays,
// and the owner answers what waits until the calendar is released.
import { expect } from "vitest";
import { decide } from "./decide";
import { openClient } from "./open-client";
import { PERIOD, type Road } from "./road";

/** The orchestrator again and again until a walk runs nothing. */
export async function walk(r: Road, rounds = 40) {
  let ran = 0;
  for (let i = 0; i < rounds; i += 1) {
    const x = await r.w.orchestrator("road-owner").runClient({
      client: r.client, period: PERIOD });
    if (!x.ok) throw new Error(x.message);
    ran += x.walk.ran.length;
    r.waiting = x.walk.waiting;
    if (x.walk.ran.length === 0 && !x.walk.skipped) break;
  }
  return ran;
}

const name = (s: any) => `${s.kind} ${s.artifact} v${s.version}`;

/** What the client's owner decides for each step that waits. The plan
 * screen is approved once, when nothing else is still coming. */
export async function answerOwner(r: Road) {
  const out: string[] = [];
  const d = { client: r.client, period: PERIOD };
  const planOnly = r.waiting.every((x) => x.screen === "plan");
  let planDone = false;
  for (const st of r.waiting) {
    if (st.screen === "plan" && (!planOnly || planDone)) continue;
    if (st.screen === "plan") planDone = true;
    const x = st.screen === "plan" ? { kind: "plan", card: "pm_demo_a1" }
      : st.kind === "client-approve" ? { kind: "approve-document",
        artifact: st.artifact, version: st.version,
        ...(st.key ? { key: st.key } : {}) }
        : st.kind === "release" ? { kind: "release-document",
          artifact: st.artifact, version: st.version,
          ...(st.key ? { key: st.key } : {}) } : null;
    if (!x) { out.push(`not for the owner: ${name(st)}`); continue; }
    const a: any = await decide(r.w, d, r.session, r.waiting, x);
    expect(a, `${x.kind} ${name(st)}: ${a.message}`).toMatchObject({
      ok: true });
    out.push(`${x.kind} ${st.artifact} v${st.version}`);
  }
  return out;
}

export async function openAndStudy(r: Road) {
  const o = await openClient(r.w, r.client, r.owner!);
  r.acct.add("Open the client", "The operator's records the walk needs "
    + "were written by the road: no part writes them.", o,
  "sign-up and set-up (write the profile, the budget and the scope "
    + "only) and the walk (reads the switch, the capabilities, the cost "
    + "table, the default mix and the published figures)");
  const d = await r.w.services.intake.saveDetails({ session: r.session,
    client: r.client, website: "https://rimal.example/", socialLinks: [{
      platform: "instagram", url: "https://instagram.example/rimal" }] });
  expect(d, JSON.stringify(d)).toMatchObject({ ok: true });
  const ran = await walk(r);
  expect(ran).toBeGreaterThan(20);
  const names = r.waiting.map(name);
  expect(names).toContain("client-approve client-brief v1");
  expect(names).toContain("client-approve agency-recommendation v1");
  const units = await r.w.h.db.query("select state, count(*)::int as n "
    + "from queue_units where kind = 'agent-run' group by state");
  r.acct.add("Study", `${ran} agent runs, each a unit of the queue, `
    + "made the brief, the dossier, nine assessments, the "
    + "recommendation (reviewed) and the win plan.",
  { waiting: names, units: units.rows });
}

export async function chooseTier(r: Road) {
  const d = { client: r.client, period: PERIOD };
  for (const [kind, artifact] of [["approve-document", "client-brief"],
    ["release-document", "access-checklist"]]) {
    const a: any = await decide(r.w, d, r.session, r.waiting,
      { kind, artifact });
    expect(a, JSON.stringify(a)).toMatchObject({ ok: true });
  }
  await walk(r);
  const a: any = await decide(r.w, d, r.session, r.waiting, { kind:
    "approve-document", artifact: "agency-recommendation",
  tier: "standard" });
  expect(a, JSON.stringify(a)).toMatchObject({ ok: true });
  const b: any = await r.w.ports.store.get(r.client, "period-budget",
    PERIOD);
  expect(b.record.via).toBe("tier-choice");
  await walk(r);
  r.acct.add("Tier chosen", "The client approved the recommendation "
    + "with the standard tier; the budget was rewritten from it.",
  { budgets: b.record.budgets });
}

export async function payOrder(r: Road) {
  const { s, w } = r;
  const c = await s.flow.choose(r.client, "standard");
  if (!c.ok) throw new Error(`${c.code}: ${c.message}`);
  const o = c.order;
  const p: any = await s.flow.pay(r.client, o.id, {
    success: "https://x.test/ok", cancel: "https://x.test/no" });
  expect(p.ok, JSON.stringify(p)).toBe(true);
  expect((await s.spend(r.client, o.month)).ok).toBe(false);
  const placed = await s.book.order(r.client, o.id);
  const ev = r.stripe.event({ session: placed!.session!, client: r.client,
    period: o.id, amount: o.grossFils, id: "evt_road_1" }, w.time.ms());
  const u = await w.h.queue.enqueue({ client: r.client, kind:
    "payment-callback", key: "evt_road_1", payload: ev });
  const done = await w.waitUnit(u.unit.id);
  expect(done.state, JSON.stringify(done)).toBe("done");
  // the same call-back again: the same key, so the same unit
  const again = await w.h.queue.enqueue({ client: r.client, kind:
    "payment-callback", key: "evt_road_1", payload: ev });
  expect(again.unit.id).toBe(u.unit.id);
  expect(await s.spend(r.client, o.month)).toMatchObject({ ok: true });
  const invs = await s.book.invoices(r.client);
  expect(invs).toHaveLength(1);
  r.acct.add("Order and payment", "The client chose the standard tier "
    + "(an order of priced lines, VAT its own line) and paid on the "
    + "hosted page; the provider's call-back went through the queue "
    + "once and an invoice was numbered.", { order: o.id,
    grossFils: o.grossFils, invoice: invs[0]!.number });
}

export async function answerUntilCalendar(r: Road) {
  const rounds: string[][] = [];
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
  expect(by.get("marketing-strategy")).toBe("released");
  const sw: any = await r.w.ports.store.get(r.client, "switch", r.client);
  expect(sw.record).toMatchObject({ planApproved: true, level: 1 });
  r.acct.add("The plan and the calendar", `${rounds.flat().length} `
    + "decisions of the owner over " + `${rounds.length} rounds; the `
    + "plan is in force at level 1 and the month's calendar is "
    + "released.", { decisions: rounds.flat() });
}
