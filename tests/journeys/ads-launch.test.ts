// W-LAUNCH-ADS: one UAE social-campaigns client, English and Arabic, from
// sign-up to renewal on the production door (LEDGER 4vi, 4sy, 4uo): the
// host's own machines, store, signed Stripe event, order watch and jobs
// table. Only the outside is recorded: three ad platforms (accounts,
// campaign writers, spend, figures), the creative maker and the readers.
// No account is real, nothing is published, nobody is contacted.
import fs from "node:fs";
import { briefApproved } from "./signed-intake";
import { describe, expect, it } from "vitest";
import { marketingClientLine } from "../../packages/contract/src";
import { actAds, allOrderWatch } from "../../packages/host-prod/src";
import { adsFormStore } from "../../packages/host-prod/src/ads-form";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import {
  ADS_ORDER_STATE, ADS_REPORT, ADS_RUN, queuedMessages, runJobs,
  type AdsMonthReport, type AdsState, type JobEnv,
} from "../../packages/worker-service/src";
// not exported by the package index: break WLA-02, imported by file
import {
  preflightMaker,
} from "../../packages/worker-service/src/ads-preflight";
import {
  approvePlan, briefChat, D0, DAY, formOf, maker, note, PLATFORMS,
  platforms, reader, reads, said, story,
} from "./ads-launch-kit";
import { shownMark } from "./ads-drive";
import { yesSigner }
  from "../../packages/worker-service/tests/ads-sign-kit";
import { handInAdFiles } from "./ad-files";
import { ARABIC, LANGS, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";
import { saveProfile } from "./profile";

import { giveWebsite } from
  "../../packages/host-prod/tests/ads-files-kit";

const WALK = process.env["WALK_OUT"];
const T0 = D0 + 6 * 36e5, MIN = 6e4;
type Door = ReturnType<typeof platforms>;
type Act = Parameters<typeof actAds>[3];
type C = Awaited<ReturnType<typeof start>>;

/** The world, the client and its order; nothing paid yet. */
async function start(lang: Lang, p: Door) {
  let env!: JobEnv;
  const w = await world({ freshSessions: true, ads: { ...p.seams,
    creatives: (c, o, pl) => preflightMaker(env, maker, reader,
      yesSigner, async () => undefined, w.h.time.iso)(c, o, pl) } });
  env = jobsEnv(w.h, w.wiring, "journey") as unknown as JobEnv;
  const records = pgRecords(w.h.db, w.h.time.iso);
  const up = await signUp(w, "paid-social");
  if (!up.order) throw new Error(up.refused?.message ?? "no order");
  await saveProfile(w, up.client);
  await giveWebsite(w.h, up.client);
  const at = (ms: number) => { w.clock.set(ms); return w.h.time.iso(); };
  const { client } = up, order = up.order.id;
  return { lang, w, p, env, records, up, client, order, at,
    forms: adsFormStore(w.h.db, w.h.time.iso), plan: `${order}-plan1`,
    tick: (ms: number) => runJobs(env, client, at(ms)),
    act: (min: number, a: Act) => { at(T0 + min * MIN);
      return actAds(w.h, { client, name: "Noor" }, order, a); } };
}

async function form(c: C) {
  const { forms, client, order, lang } = c;
  expect((await forms.save(client, order, { ...formOf(lang),
    emirates: ["riyadh"] })).ok).toBe(false);
  expect((await forms.save(client, order, { ...formOf(lang),
    monthlyAdBudgetAed: 0 })).ok).toBe(false);
  expect((await forms.save(client, order, formOf(lang))).ok).toBe(true);
  const kept = await forms.read(order);
  expect(kept?.platforms.map((x) => x.platform)).toEqual(PLATFORMS);
  expect(kept?.adBudget).toEqual({ monthlyAed: 18000, paidTo: "platforms" });
  note(lang, "form", "refused outside the UAE and a nil budget; kept 3 "
    + `platforms, AED 18000 a month to the platforms, ${kept!.emirates}`);
}

async function brief(c: C) {
  const { w, lang, client, order, env, up } = c;
  const chat = await briefChat(w, client, order,
    () => c.forms.read(order), lang);
  expect([chat.st.ok, chat.a.ok, chat.b.ok], JSON.stringify(chat.b)
    .slice(0, 400)).toEqual([true, true, true]);
  const s = (chat.b as { state: { turns: unknown[]; ready: boolean } })
    .state;
  note(lang, "brief-chat", `${s.turns.length} turns, ready ${s.ready}`);
  w.clock.set(Date.UTC(2026, 11, 20, 9));
  // no file yet: the till refuses, then the client adds their own
  const atTill = async () => {
    const no = await w.s.flow.pay(client, order,
      { success: "/ok", cancel: "/no" });
    expect(no).toMatchObject({ ok: false,
      message: expect.stringMatching(/Add your own file/) });
    note(lang, "no-file", "payment refused until a file is added");
    await handInAdFiles(w, client, PLATFORMS);
  };
  const unit = await payAndStart(w, { did: () => undefined },
    { ...up as Required<typeof up>, atTill });
  // the one payment message; its Arabic is held for its gate record
  // (LEDGER 4me), so the client reads what the line itself gives
  const told = await said(env, client, lang, `order/${order}/received`);
  expect(told).toBe(marketingClientLine("order.received")[lang]);
  note(lang, "paid", told!);
  note(lang, "unit", unit);
  const f = (await allOrderWatch(w.h, w.wiring)!.facts(client))
    .find((x) => x.order === order);
  expect(f).toMatchObject({ paid: true });
  // the brief's own approval: the ads seats read the signed brief
  await briefApproved(w, client);
  await approvePlan(w, client, order);
}

/** Accounts asked for, a stranger's account refused, then linked. */
async function connect(c: C) {
  const { p, env, client, lang, tick } = c;
  await tick(T0);
  const ask = await said(env, client, lang, "/link/");
  reads(lang, "link", ask);
  for (const x of PLATFORMS) expect(ask).toContain(
    `https://connect.example.test/${x}`);
  p.linked.push(...PLATFORMS.map((x) => ({ platform: x,
    accountId: `acct-${x}`, username: "demobakery",
    owned: x !== "tiktok" })));
  const wrong = await tick(T0 + MIN);
  expect(wrong.some((r) => /gave|retry|held/.test(r.state))).toBe(true);
  expect(p.log).toEqual([]);
  p.linked.find((x) => x.platform === "tiktok")!.owned = true;
}

/** Preflight and preview, one revision, then every ad approved. */
async function creatives(c: C) {
  const { p, env, client, lang, tick, act, records, order, plan } = c;
  await tick(T0 + 2 * MIN);
  reads(lang, "preview", await said(env, client, lang, "/shown"));
  reads(lang, "preflight", await said(env, client, lang, "/advice"));
  const advice = await records.get<{ creatives: { id: string;
    held: boolean }[] }>("ads-preflight", `${client}/${order}/${plan}`);
  expect(advice?.creatives.find((x) => x.id === "cr-meta-b")?.held)
    .toBe(true);
  await act(3, { kind: "revise", creative: "cr-tiktok",
    note: "make the colour warmer" });
  await tick(T0 + 4 * MIN);
  reads(lang, "revision", await said(env, client, lang, "round-1"));
  for (const [i, id] of ["cr-meta", "cr-meta-b", "cr-tiktok",
    "cr-google"].entries()) {
    await act(5 + i, { kind: "approve-creative", creative: id,
      shown: await shownMark(c.w.h, c, plan, id) });
  }
  await tick(T0 + 10 * MIN);
  expect(p.log.filter((x) => x.startsWith("build")).length).toBe(3);
  expect(p.log.some((x) => x.startsWith("start"))).toBe(false);
}

/** The money asked once; a wrong total held; the right one starts. */
async function money(c: C) {
  const { p, env, client, lang, tick, act, records, order, plan } = c;
  const ask = await said(env, client, lang, "/money/");
  reads(lang, "money-asked", ask);
  expect(ask).not.toMatch(/fee|رسوم/i);
  await act(11, { kind: "approve-money", plan, totalAed: 9999 });
  await tick(T0 + 12 * MIN);
  expect(p.log.some((x) => x.startsWith("start"))).toBe(false);
  const st = await records.get<AdsState>(ADS_ORDER_STATE,
    `${client}/${order}`);
  const total = st!.plan!.totalAed;
  expect(total).toBeLessThanOrEqual(18000);
  await act(13, { kind: "approve-money", plan, totalAed: total });
  await tick(T0 + 14 * MIN);
  expect(p.log.filter((x) => x.startsWith("start")).length).toBe(3);
  reads(lang, "launched", await said(env, client, lang, "/launched/"));
}

/** The first 72 hours and the weeks after: read and kept, not told. */
async function figures(c: C) {
  const { p, client, order, lang, tick, records } = c;
  p.setSpend(1, 7, 50);
  const before = (await queuedMessages(records, client)).length;
  await tick(D0 + 3 * DAY + 12 * 36e5);
  const run = await records.get<{ days: Record<string, Record<string,
    number>> }>(ADS_RUN, `${client}/${order}`);
  expect(Object.keys(run!.days["meta"]!)).toHaveLength(4);
  const n72 = (await queuedMessages(records, client)).length;
  await tick(D0 + 8 * DAY + 12 * 36e5);
  const week = (await queuedMessages(records, client)).length;
  await tick(D0 + 10 * DAY + 12 * 36e5);
  const next = (await queuedMessages(records, client)).length;
  expect(n72 - before).toBe(1);
  expect(week - n72).toBe(0);
  expect(next - week).toBe(1);
  note(lang, "figures", `72 hours: ${n72 - before} new client message(s); `
    + `day 8: ${week - n72} more; day 10: ${next - week} more (WLA-03)`);
}

/** The month's report, once, after the period; the pauses at its end. */
async function report(c: C) {
  const { p, env, client, order, lang, tick, records } = c;
  p.setSpend(8, 44, 0);
  const end = Date.UTC(2027, 1, 4, 6);
  await tick(end);
  await tick(end + 36e5);
  const rep = await records.get<AdsMonthReport>(ADS_REPORT,
    `${client}/${order}`);
  expect(rep?.rows.map((r) => r.platform)).toEqual(PLATFORMS);
  expect((await queuedMessages(records, client)).filter((m) =>
    m.key === `ads/${order}/report`)).toHaveLength(1);
  reads(lang, "report", await said(env, client, lang, "/report"));
  expect(p.log.filter((x) => x.startsWith("pause")).length).toBe(3);
  note(lang, "period", `report ${rep!.from} to ${rep!.to}; the plan began `
    + "2026-12-22 for 30 days (WLA-04)");
  expect([rep!.from, rep!.to]).toEqual(["2026-12-22", "2027-01-20"]);
  return end;
}

/** The same client takes the service for the next period. */
async function renew(c: C, end: number) {
  const { w, env, client, order, lang, tick, records, forms, p } = c;
  w.clock.set(end + 2 * 36e5);
  const again = await w.s.flow.choose(client, "standard",
    { start: "2027-02-04", days: 30 }, "paid-social");
  expect(again.ok).toBe(true);
  const { order: o, job } = again as unknown as { order: { id: string };
    job: string };
  expect(o.id).not.toBe(order);
  note(lang, "renewal", `order ${o.id}; form carried over: `
    + `${await forms.read(o.id) ? "yes" : "no"} (WLA-05)`);
  w.clock.set(end + 3 * 36e5);
  await payAndStart(w, { did: () => undefined }, { client, order: o,
    job });
  await tick(end + 4 * 36e5);
  // the form came with the renewal, so the order is not held (WLA-05)
  expect(await forms.read(o.id)).toBeDefined();
  expect(await records.get("ads-hold", `${client}/${o.id}`))
    .toBeUndefined();
  p.linked.length = 0;
  await tick(end + 4 * 36e5 + MIN);
  reads(lang, "renewal-link", await said(env, client, lang,
    `ads/${o.id}/link/`));
}

/** Every message the client got reads in its own language, both ways. */
async function languages(c: C) {
  for (const m of await queuedMessages(c.records, c.client)) {
    expect(ARABIC.test(m.en), `${m.key}: English holds Arabic`).toBe(false);
    // the figures lines are in org/client-arabic (group `ads`): the
    // client reads English there until the group's gate record passes
    // (LEDGER 4me), so only the other messages must hold Arabic
    // the payment line's Arabic is held the same way
    if (m.key.includes("/figures/") || m.key.endsWith("/received")) continue;
    expect(ARABIC.test(m.ar), `${m.key}: no Arabic text`).toBe(true);
  }
}

describe.each(LANGS)("ads launch walk (%s)", (lang: Lang) => {
  it("walks one client from sign-up to renewal", async () => {
    const c = await start(lang, platforms());
    note(lang, "sign-up", `client ${c.client} chose paid-social, order `
      + c.order);
    await form(c);
    await brief(c);
    await connect(c);
    await creatives(c);
    await money(c);
    await figures(c);
    await renew(c, await report(c));
    await languages(c);
    if (WALK && lang === "ar") fs.writeFileSync(WALK, story.join("\n"));
  });
});
