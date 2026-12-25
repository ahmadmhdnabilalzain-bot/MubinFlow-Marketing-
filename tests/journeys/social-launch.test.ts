// The launch walk of the social content service (LEDGER 4sy, 4vf, 4uo):
// one UAE client, English and Arabic, package 1 and package 2, from
// sign-up to the renewal notice for month 2, on the production door
// (host-prod machines, the real store, a signed Stripe event, the real
// order watch and runOrderRules). Stood in: the makers and the seats
// (4sm) and Zernio's network edge (no real account, 4uo). GU_PROOF_FILE
// keeps the printed story of the walk.
import { approveScripts } from "./social-writer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fakeZernio } from "../../packages/connect-zernio/src";
import { runOrderRules } from "../../packages/site-deploy/src";
import {
  queuedMessages, recordSocialAct, runJobs,
} from "../../packages/worker-service/src";
import { allOrderWatch } from "../../packages/host-prod/src";
import {
  jobsEnv, runnerSteps,
} from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import {
  piecesForPackage, writeSocialForm,
} from "../../packages/host-prod/src/social-form";
import { whyNotShown } from "./why-shown";
import { LANGS, Trail, appHasRoute, type Lang } from "./kit";
import { openAsApp, payAndStart, signUp, world } from "./world";
import { FORM, briefByChat, useBookBrief } from "./social-wire";

const HOUR = 3_600_000;
const APP = new URL("../../apps/web/src/app", import.meta.url).pathname;

const ACCOUNTS = [
  { accountId: "ig1", platform: "instagram", username: "rivala",
    profileId: "prof-1", ads: false },
  { accountId: "tt1", platform: "tiktok", username: "demobakery",
    profileId: "prof-1", ads: false }];

const walk = (lang: Lang, pkg: 1 | 2) => async () => {
  const t = new Trail("social-launch", lang, "SOC-AR");
  const story: string[] = [];
  const say = (s: string) => { story.push(`[${lang} p${pkg}] ${s}`); };
  process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
    os.tmpdir(), "sl-zips-"));
  const fake = fakeZernio(ACCOUNTS);
  const w = await world({ social: true, zernio: fake.http });
  await useBookBrief(w);
  // the client starts the day they sign up (the period's first day)
  w.clock.set(Date.parse("2026-12-20T09:00:00Z"));
  const rec = pgRecords(w.db, w.h.time.iso);
  // 1. sign-up by email code, then the service chosen
  const up = await signUp(w, "organic-social");
  if (!up.order) t.stop("sign-up", "SOC-01", `${up.refused?.code}: `
    + `${up.refused?.message}`);
  const { client, order, job } = up as Required<typeof up>;
  const days = order.period.days;
  say(`sign-up by e-mail code ok; organic-social chosen; order ${order.id}, `
    + `period ${order.period.start} for ${days} days`);
  t.did("sign-up");
  await openAsApp(w, client);
  // 2. the social form, filed once
  const form = { ...FORM, package: pkg };
  const f1 = await writeSocialForm(rec, client, order.id, form);
  const f2 = await writeSocialForm(rec, client, order.id, form);
  expect(f1.ok).toBe(true);
  expect(f2).toMatchObject({ ok: false, code: "already-filed" });
  say(`form: instagram+tiktok, goal orders, package ${pkg}; a second `
    + "filing is refused");
  t.did("form");
  // 3. the briefing chat, the answers landing on the form
  const chat = await briefByChat(w, client, order.id);
  expect(chat.said.every((r) => r.ok)).toBe(true);
  expect(chat.answers).toMatchObject({ music: "calm" });
  say(`brief chat: ${chat.said.length} turns; answers ${JSON.stringify(
    chat.answers)}`);
  t.did("brief-chat");
  // 4. the signed brief, then the signed Stripe event pays
  const unit = await payAndStart(w, t, { client, order, job });
  say(`payment by a signed event; the production door: ${unit.slice(0, 120)}`);
  const run = (hours = 0) => {
    w.clock.add(hours * HOUR);
    return runJobs(jobsEnv(w.h, w.wiring, "journey"), client, w.h.time.iso());
  };
  await run(1);
  // a video is its script until the client approves it (4xa)
  say(`${await approveScripts(rec, client, order.id, w.h.time.iso(),
    () => run(1))} video scripts approved by the client`);
  // 5. the first set made, shown to the client
  const want = piecesForPackage(pkg, days);
  const sets = () => queuedMessages(rec, client);
  const previews = (await sets()).filter((m) => m.kind === "preview");
  // the month is shown whole (4wm): one email, every piece waiting
  expect(previews, await whyNotShown(rec, `${client}/${order.id}`))
    .toHaveLength(1);
  const first = await rec.get<{ pieces: { status: string }[] }>(
    "social-order", `${client}/${order.id}`);
  expect(first!.pieces.filter((x) => x.status === "waiting"))
    .toHaveLength(want);
  for (const m of previews) {
    t.line("preview", m);
    expect(appHasRoute(APP, m.link!)).toBe(true);
  }
  say(`first set: ${first!.pieces.length} pieces in one preview mail `
    + `(package ${pkg} over ${days} days gives ${want}); its link is a `
    + "route of the app");
  say(`client sees (${lang}): "${previews[0]![lang].slice(0, 110)}" `
    + `with link ${previews[0]!.link}`);
  t.did("first-set");
  // 6. one revision round on p1, the rest approved by the client
  const at = () => w.h.time.iso();
  await recordSocialAct(rec, client, order.id, { piece: "p1",
    kind: "comment", text: "Warmer, please" }, at());
  await run(1);
  const afterRev = (await sets()).filter((m) => m.key.includes("p1/"));
  say(`revision asked on p1; client lines: ${afterRev.map((m) => m.key
    .replace(`social/${order.id}/`, "")).join(", ")}`);
  expect(afterRev.some((m) => m.key.includes("revising"))).toBe(true);
  const o = (await rec.get<{ pieces: { id: string; status: string }[] }>(
    "social-order", `${client}/${order.id}`))!;
  for (const p of o.pieces) {
    await recordSocialAct(rec, client, order.id,
      { piece: p.id, kind: "approve" }, at());
  }
  t.did("revision-and-approval");
  // 7. scheduled posting through the Zernio door. The verified payment
  // wrote the plan approval the run budget's gate reads (SOC-L3): the
  // gate itself answers, nothing stands in for it.
  const gate = await w.wiring.schedule!.maySpend(client, order.id, "post");
  say(`real spend gate for the first post: ${JSON.stringify(gate)}`);
  expect(gate.ok).toBe(true);
  await run(1);
  await run(1);
  const sched = await rec.get<{ planned: object; sent: object }>(
    "schedule-order", `${client}/${order.id}`);
  say(`scheduling: state ${sched ? "kept" : "MISSING"}`);
  expect(sched, "no scheduling order was opened by payment").toBeDefined();
  await w.round();
  expect(fake.posts.size).toBeGreaterThan(0);
  say(`zernio recorded ${fake.posts.size} scheduled posts, ${fake.calls
    .length} calls, none to an account of ours`);
  t.did("scheduled");
  // 8. the month goes by: each post leaves at its time, the client's
  // own account only; the report follows 48 hours after the period
  const period = (await rec.get<{ periodStart: string; periodDays: number }>(
    "schedule-order-config", `${client}/${order.id}`))!;
  fake.totals.set(period.periodStart, { posts: want, reach: 4200,
    impressions: 6100, engagements: 310, clicks: 45, followers: 1260 });
  for (let d = 0; d < 36; d++) {
    await run(24);
    for (let k = 0; k < 4; k++) await w.round();
  }
  const sends = fake.calls.filter((c) => c.method === "POST"
    && c.url.endsWith("/posts")).map((c) => c.body as { platforms: {
    accountId: string }[] });
  const used = [...new Set(sends.flatMap((x) => x.platforms.map((y) =>
    y.accountId)))];
  say(`month: Zernio holds ${fake.posts.size} of ${want} scheduled posts; `
    + `accounts used: ${used.join(",")} (the client's own)`);
  expect(fake.posts.size).toBe(want);
  expect(used.every((a) => ["ig1", "tt1"].includes(a))).toBe(true);
  t.did("month-posted");
  for (const m of await sets()) t.line(m.key, m);
  say(`every one of ${(await sets()).length} lines the client was sent `
    + `reads in ${lang}`);
  // 9. the figures: every send wrote a public post record (SOC-L4)
  // that the 1h, 24h, 72h and 7-day readers find
  const posts = await w.h.ports.store.list(client, "post",
    (p) => p.state === "public");
  const n72 = posts.ok ? posts.records.length : -1;
  say(`post records for the figures readers: ${n72} public, `
    + `${fake.posts.size} sent`);
  expect(n72).toBe(fake.posts.size);
  const seen = await jobsEnv(w.h, w.wiring, "journey").ports.posts!(client);
  expect(seen).toHaveLength(n72);
  // 10. the month's report, in the client's language
  const msgs = await sets();
  const rep = msgs.find((m) => m.key.includes("/report/"));
  say(`month report message: ${rep ? "sent" : "MISSING"}`);
  expect(rep, "no month report reached the client").toBeDefined();
  t.line("report", rep!);
  expect(`${rep!.en} ${rep!.ar}`).not.toMatch(/AED|revenue|ROI|sales/i);
  say(`report (${lang}): ${rep![lang].replace(/\s+/g, " ").slice(0, 220)}`);
  t.did("report");
  // 11. the renewal notice for month 2: the runner's own step sends it
  // seven days before the period ends, once, to the order's owner
  const step = runnerSteps(w.h, w.wiring, "journey")
    .find((x) => x.id === "renewal-notice")!;
  const terms = await w.h.ports.store.list(client, "terms");
  const ownerId = terms.ok ? terms.records[0]!.record.by.userId : "";
  const owed = async () => {
    const r = await w.h.ports.notify.list(client, { kind: "user",
      userId: ownerId, role: "client-owner" });
    return r.ok ? r.items.filter((x) => x.refersTo.some((k) =>
      k.startsWith("renewal-"))).length : -1;
  };
  const today = w.h.time.ms();
  w.clock.set(Date.parse("2027-01-05T09:00:00Z"));
  await step.run();
  expect(await owed()).toBe(0);
  w.clock.set(Date.parse("2027-01-12T09:00:00Z"));
  await step.run();
  await step.run();
  expect(await owed()).toBe(1);
  w.clock.set(today);
  say("renewal notice for month 2: sent once, 7 days before the end, to "
    + "the order's owner by the runner's step");
  const watch = allOrderWatch(w.h, w.wiring)!;
  const rules = await runOrderRules({ store: w.h.ports.store,
    now: w.h.time.iso } as never, client, watch, rec as never);
  say(`order rules at the end: ${JSON.stringify(rules)}`);
  if (process.env["GU_PROOF_FILE"]) fs.appendFileSync(
    process.env["GU_PROOF_FILE"]!, `${story.join("\n")}\n`);
  t.end();
};

// a writer that hands in posts whatever it is asked: nothing is made
// and the client is shown nothing (5dj)
const postsOnly = async () => {
  const t = new Trail("social-launch", "en", "SOC-MIX");
  const w = await world({ social: true,
    zernio: fakeZernio(ACCOUNTS).http });
  await useBookBrief(w, "posts");
  w.clock.set(Date.parse("2026-12-20T09:00:00Z"));
  const rec = pgRecords(w.db, w.h.time.iso);
  const up = await signUp(w, "organic-social");
  const { client, order, job } = up as Required<typeof up>;
  await openAsApp(w, client);
  await writeSocialForm(rec, client, order.id, FORM);
  await briefByChat(w, client, order.id);
  await payAndStart(w, t, { client, order, job });
  for (let i = 0; i < 4; i++) {
    w.clock.add(HOUR);
    await runJobs(jobsEnv(w.h, w.wiring, "journey"), client,
      w.h.time.iso());
  }
  const shown = (await queuedMessages(rec, client))
    .filter((m) => m.kind === "preview");
  expect(shown).toHaveLength(0);
  const job2 = await rec.get<{ lastError?: string }>("job-state",
    `${client}/social-order:${order.id}`);
  expect(job2?.lastError)
    .toMatch(/held for our team: the month is not the mix/);
};

describe.each(LANGS)("social launch journey (%s)", (lang: Lang) => {
  it("package 1: sign-up to scheduled posts", walk(lang, 1), 400_000);
  it("package 2: sign-up to scheduled posts", walk(lang, 2), 400_000);
});

it("a writer that hands in posts only is refused", postsOnly, 400_000);
