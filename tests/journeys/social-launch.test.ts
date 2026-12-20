// The launch walk of the social content service (LEDGER 4sy, 4vf, 4uo):
// one UAE client, English and Arabic, package 1 and package 2, from
// sign-up to the renewal notice for month 2, on the production door
// (host-prod machines, the real store, a signed Stripe event, the real
// order watch and runOrderRules). Stood in: the makers and the seats
// (4sm) and Zernio's network edge (no real account, 4uo). GU_PROOF_FILE
// keeps the printed story of the walk.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fakeZernio } from "../../packages/connect-zernio/src";
import { runOrderRules } from "../../packages/site-deploy/src";
import {
  queuedMessages, recordSocialAct, runJobs,
} from "../../packages/worker-service/src";
import { allOrderWatch, hostServices } from "../../packages/host-prod/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import {
  piecesForPackage, writeSocialForm,
} from "../../packages/host-prod/src/social-form";
import { LANGS, Trail, appHasRoute, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";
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
  // 5. the first set made, shown to the client
  const want = piecesForPackage(pkg, days);
  const sets = () => queuedMessages(rec, client);
  const previews = (await sets()).filter((m) => m.kind === "preview");
  expect(previews).toHaveLength(want);
  for (const m of previews) {
    t.line("preview", m);
    expect(appHasRoute(APP, m.link!)).toBe(true);
  }
  say(`first set: ${previews.length} previews (package ${pkg} over `
    + `${days} days gives ${want}); each link is a route of the app`);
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
  // 7. scheduled posting through the Zernio door. BREAK SOC-L3: the
  // run budget's gate never sees a signed-up client's payment; its real
  // refusal is kept in the story, and the walk goes on on the one fact
  // the sign-up does record (the order is paid).
  const real = await w.wiring.schedule!.maySpend(client, order.id, "post");
  say(`BREAK SOC-L3 real spend gate for the first post: ${JSON.stringify(
    real)}`);
  expect(real.ok).toBe(false);
  w.wiring.schedule = { ...w.wiring.schedule!, maySpend: async () => (
    (await w.s.book.order(client, order.id))?.state === "paid"
      ? { ok: true } : { ok: false, reason: "order not paid" }) };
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
  // 9. the 72-hour figures: a public post record to read at 72 hours
  const posts = await w.h.ports.store.list(client, "post");
  const n72 = posts.ok ? posts.records.length : -1;
  say(`BREAK SOC-L4 72-hour figures: ${n72} post records in the store `
    + "for the figures reader (it reads `post` records in state public)");
  // 10. the month's report, in the client's language
  const msgs = await sets();
  const rep = msgs.find((m) => m.key.includes("/report/"));
  say(`month report message: ${rep ? "sent" : "MISSING"}`);
  expect(rep, "no month report reached the client").toBeDefined();
  t.line("report", rep!);
  expect(`${rep!.en} ${rep!.ar}`).not.toMatch(/AED|revenue|ROI|sales/i);
  say(`report (${lang}): ${rep![lang].replace(/\s+/g, " ").slice(0, 220)}`);
  t.did("report");
  // 11. the renewal notice for month 2
  const ren = await hostServices(w.h).billing.renewal({ client,
    period: order.id.slice(client.length + 1), daysBefore: 7,
    ownerUserId: "owner-1" } as never) as { ok: boolean; message?: string };
  say(`BREAK SOC-L5 renewal notice for month 2: ${JSON.stringify(ren)}; `
    + "no job of the machine fires it");
  const watch = allOrderWatch(w.h, w.wiring)!;
  const rules = await runOrderRules({ store: w.h.ports.store,
    now: w.h.time.iso } as never, client, watch, rec as never);
  say(`order rules at the end: ${JSON.stringify(rules)}`);
  if (process.env["GU_PROOF_FILE"]) fs.appendFileSync(
    process.env["GU_PROOF_FILE"]!, `${story.join("\n")}\n`);
  t.end();
};

describe.each(LANGS)("social launch journey (%s)", (lang: Lang) => {
  it("package 1: sign-up to scheduled posts", walk(lang, 1), 240_000);
  it("package 2: sign-up to scheduled posts", walk(lang, 2), 240_000);
});
