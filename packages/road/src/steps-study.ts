// Steps 4 to 7: the client is opened, studied, chooses a tier, pays,
// and the owner answers what waits until the calendar is released.
import { expect } from "vitest";
import { marketingScreenOf } from "@payroll/engine/marketing";
import { marketingFixture } from "@payroll/marketing/marketing";
import { completeList } from "../../signup/tests/list-kit";
import { decide } from "./decide";
import { standInFloor } from "./floor-stand";
import type { Road } from "./road";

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

/** The plan screen's list for this period: the newest version of every
 * plan document, those approved in an earlier round included (the
 * pilot's helper would take the best of every period). */
async function planDocuments(r: Road) {
  const best = new Map<string, number>();
  const take = (artifact: string, version: number) =>
    best.set(artifact, Math.max(best.get(artifact) ?? 0, version));
  const docs: any = await r.w.ports.store.list(r.client, "document",
    (x: any) => x.period === r.period);
  for (const { record } of docs.records) {
    const e = record.envelope;
    if (marketingScreenOf(e.artifact) !== "plan") continue;
    if (["signed-off", "released"].includes(e.status)) {
      take(e.artifact, e.version);
    }
  }
  for (const y of r.waiting.filter((y) => y.screen === "plan")) {
    take(y.artifact, y.version);
  }
  return [...best].map(([artifact, version]) => ({ artifact, version }));
}

/** What the client's owner decides for each step that waits. The plan
 * screen is approved once, when nothing else is still coming. */
export async function answerOwner(r: Road) {
  const out: string[] = [];
  const d = { client: r.client, period: r.period };
  const planOnly = r.waiting.every((x) => x.screen === "plan");
  let planDone = false;
  for (const st of r.waiting) {
    if (st.screen === "plan" && (!planOnly || planDone)) continue;
    if (st.screen === "plan") planDone = true;
    const x = st.screen === "plan" ? { kind: "plan", card: "pm_demo_a1",
      documents: await planDocuments(r) }
      : st.kind === "client-approve" ? { kind: "approve-document",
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
  expect(ran).toBeGreaterThan(20);
  const names = r.waiting.map(name);
  expect(names).toContain("client-approve client-brief v1");
  expect(names).toContain("client-approve agency-recommendation v1");
  const units = await r.w.h.db.query("select state, count(*)::int as n "
    + "from queue_units where kind = 'agent-run' group by state");
  r.acct.add("Study", `${ran} agent runs, each a unit of the queue, `
    + "made the brief, the dossier, seven assessments, the "
    + "recommendation (reviewed) and the win plan.",
  { waiting: names, units: units.rows });
}

export async function chooseTier(r: Road) {
  const d = { client: r.client, period: r.period };
  // the client confirms the drafted brief, then releases it
  for (const kind of ["approve-document", "release-document"]) {
    const x: any = await decide(r.w, d, r.session, r.waiting,
      { kind, artifact: "client-brief" });
    expect(x, JSON.stringify(x)).toMatchObject({ ok: true });
    await walk(r);
  }
  const a: any = await decide(r.w, d, r.session, r.waiting, { kind:
    "approve-document", artifact: "agency-recommendation",
  tier: "standard" });
  expect(a, JSON.stringify(a)).toMatchObject({ ok: true });
  const b: any = await r.w.ports.store.get(r.client, "period-budget",
    r.period);
  expect(b.record.via).toBe("tier-choice");
  await walk(r);
  r.acct.add("Tier chosen", "The client approved the recommendation "
    + "with the standard tier; the budget was rewritten from it.",
  { budgets: b.record.budgets });
}

export async function payOrder(r: Road) {
  const { s, w } = r;
  // the order is for the period the client planned: the spend gate
  // looks for the order under that period's key
  const c = await s.flow.choose(r.client, "standard",
    { start: r.period.slice(0, 10), days: 30 });
  if (!c.ok) throw new Error(`${c.code}: ${c.message}`);
  const o = c.order;
  // the client has answered every line of the services it buys (5dp):
  // the order's own, and those each plan approval asks for, content and
  // the boosting budget
  for (const service of new Set([...o.orderedServices ?? [],
    "organic-social", "paid-social"])) {
    await completeList(w.h.ports.store, r.client, o.id, service);
  }
  const p: any = await s.flow.pay(r.client, o.id, {
    success: "https://x.test/ok", cancel: "https://x.test/no" });
  expect(p.ok, JSON.stringify(p)).toBe(true);
  expect((await s.spend(r.client)).ok).toBe(false);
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
  expect(await s.spend(r.client)).toMatchObject({ ok: true });
  const invs = await s.book.invoices(r.client);
  expect(invs).toHaveLength(1);
  r.acct.add("Order and payment", "The client chose the standard tier "
    + "(an order of priced lines, VAT its own line) and paid on the "
    + "hosted page; the provider's call-back went through the queue "
    + "once and an invoice was numbered.", { order: o.id,
    grossFils: o.grossFils, invoice: invs[0]!.number });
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
