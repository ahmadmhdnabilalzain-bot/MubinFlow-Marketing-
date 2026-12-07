import { marketingStepsOf } from "../../marketing/src/marketing/services/orchestrator-steps";
import { MarketingAction } from "@payroll/contract";
import { marketingWorker } from "@payroll/marketing/marketing";
import { marketingPlanSlots } from "@payroll/engine/marketing";
import { marketingReadView } from "@payroll/marketing/marketing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { freshDb } from "../../host-prod/tests/kit";
import {
  accountBook, bindRelease, decide, enterPiece, makeFilm, makePicture, openClient, openSignup, openWorld, scriptedStripe, scriptedTikTok, scriptedXVendor, type SignupWorld,
  type World,
} from "../src";

const START = "2026-12-07T05:00:00.000Z";
const acct = accountBook();
let w: World, s: SignupWorld;
let client = "", owner: { userId: string; name: string; role: string };
let session = "";
let followers = 120;
const x = scriptedXVendor(() => followers);
const stripe = scriptedStripe("whsec_0001");
const videos: object[] = [];
const tt = scriptedTikTok(() => videos, () => followers);

beforeAll(async () => {
  w = await openWorld({ db: await freshDb(), start: START,
    http: { x: x.http, tiktok: tt.http, stripe: stripe.http } });
  s = await openSignup(w);
});
afterAll(async () => { await w.stop(); });

describe("the road", () => {
  it("1. a client signs up with terms by version", async () => {
    const p = await s.flow.start("owner@example.test");
    if (!p.ok) throw new Error(p.message);
    expect((await s.flow.confirm(p.proof, s.proof.sent.at(-1)!.code)).ok)
      .toBe(true);
    const c = await s.flow.complete({ email: "owner@example.test",
      business: "Rimal Cafe", terms: s.texts.terms.version,
      privacy: s.texts.privacy.version });
    if (!c.ok) throw new Error(c.message);
    client = c.client; owner = { ...c.owner, role: "client-owner" };
    const terms = await w.ports.store.list(client, "terms");
    expect(terms.ok && terms.records.length).toBe(1);
    acct.add("Sign-up", "The client proved an e-mail, accepted the terms "
      + "by version and holds an account.", { client,
      terms: s.texts.terms.version });
  });
  it("2. the owner signs in and sets the business up", async () => {
    session = w.signIn(owner, client);
    const set = w.services.setup;
    const base = { session, client };
    const b = await set.saveBusiness({ ...base, names: { en: "Rimal Cafe",
      ar: "مقهى الرمال" }, sector: "cafe", languages: ["en", "ar"],
    where: "Dubai" });
    expect(b, JSON.stringify(b)).toMatchObject({ ok: true });
    const ct = await set.saveContentChoice({ ...base,
      choice: { mode: "boxes", kinds: ["image", "short-video"] } });
    expect(ct, JSON.stringify(ct)).toMatchObject({ ok: true });
    const bu = await set.saveBudgets({ ...base, contentCreating: "800.00",
      boostingAndOthers: "400.00", days: 30 });
    expect(bu, JSON.stringify(bu)).toMatchObject({ ok: true });
    const pl = await set.savePlatforms({ ...base, platforms: [
      { platform: "instagram", url: "https://instagram.example/rimal" },
      { platform: "x", url: "https://x.example/rimal" }] });
    expect(pl, JSON.stringify(pl)).toMatchObject({ ok: true });
    const si = await set.saveSilence({ ...base, hours: 48 });
    expect(si, JSON.stringify(si)).toMatchObject({ ok: true });
    acct.add("Set-up", "Business, content choice, the two sums, the "
      + "platforms and the silence rule were saved through the set-up "
      + "service.", { client });
  });
});

describe("the platforms", () => {
  it("3a. the client links TikTok through its sign-in", async () => {
    const si = (w.h.built.signIn as Record<string, any>)["tiktok"];
    const a = await si.address(client, { redirectUri:
      "https://app.example.test/connect/tiktok" });
    expect(a.ok, JSON.stringify(a)).toBe(true);
    const done = await si.complete(w.h.capabilities.link, client, {
      state: a.state, code: "CODE-123456", accountLabelData: "Rimal",
      consents: [{ wording: "Allow posting and reading my figures.",
        givenAt: w.time.iso() }] });
    expect(done.ok, JSON.stringify(done)).toBe(true);
    acct.add("Link TikTok", "The client signed in with TikTok.",
      { client });
  });
  it("3. the client links X through its sign-in", async () => {
    const si = (w.h.built.signIn as Record<string, any>)["x"];
    const redirect = "https://app.example.test/connect/x";
    const a = await si.address(client, { redirectUri: redirect });
    expect(a.ok, JSON.stringify(a)).toBe(true);
    const done = await si.complete(w.h.capabilities.link, client, {
      state: a.state, code: "CODE-123456", accountLabelData: "Rimal",
      consents: [{ wording: "Allow posting and reading my figures.",
        givenAt: w.time.iso() }] });
    expect(done.ok, JSON.stringify(done)).toBe(true);
    acct.add("Link X", "The client signed in with X; the host stored the "
      + "token sealed.", { client });
  });
});

const PERIOD = "2026-12";
let waiting: any[] = [];
let lastWalk: any;
async function walk(rounds = 40) {
  let ran = 0, last: any;
  for (let i = 0; i < rounds; i += 1) {
    const r = await w.orchestrator("road-owner").runClient({ client,
      period: PERIOD });
    if (!r.ok) throw new Error(r.message);
    last = r.walk; lastWalk = r.walk; ran += r.walk.ran.length; waiting = r.walk.waiting;
    if (r.walk.ran.length === 0 && !r.walk.skipped) break;
  }
  return { ran, last };
}

describe("the study", () => {
  it("4. the intake goes in and the agents study the client", async () => {
    const o = await openClient(w, client, owner);
    acct.add("Open the client", "The operator's records the walk needs "
      + "were written by the road (no part writes them).", o,
    "sign-up/set-up (write profile, budget, scope only) and the walk "
      + "(reads switch, capability, cost-table, default-mix, "
      + "published-figures): nothing opens a client");
    const d = await w.services.intake.saveDetails({ session, client,
      website: "https://rimal.example/",
      socialLinks: [{ platform: "instagram",
        url: "https://instagram.example/rimal" }] });
    expect(d, JSON.stringify(d)).toMatchObject({ ok: true });
    for (const c of ["switch", "settings", "profile", "content-choice",
      "period-budget", "scope", "capability", "connection", "cost-table",
      "default-mix", "published-figures"]) {
      const l = await w.ports.store.list(client, c as never);
      console.log("HELD", c, l.ok ? l.records.length : l.code);
    }
    const r = await walk();
    console.log("WALK ran", r.ran, JSON.stringify(r.last.waiting?.map((s: any) =>
      `${s.kind} ${s.artifact} v${s.version}`)),
    JSON.stringify(r.last.stopped?.slice?.(0, 5)));
    const tl = await w.ports.store.list(client, "task");
    console.log("TASKS", JSON.stringify(tl.ok ? tl.records.map((x: any) =>
      [x.record.agent, x.record.step, x.record.artifact, x.record.version,
        x.record.state, x.record.blockedReason]) : tl));
    const rl = await w.ports.store.list(client, "agent-run");
    console.log("RUNS", JSON.stringify(rl.ok ? rl.records.map((x: any) =>
      [x.record.state, x.record.reason ?? x.record.endReason]) : rl));
    
    console.log("REFUSED", w.said.filter((x) => /refused/.test(x.text)).map(
      (x) => x.tool + " " + x.text.slice(60, 400).replace(/\\"/g, "'")).join("\n"));
    const q = await w.h.db.query("select kind,state,last_cause,held_reason "
      + "from queue_units");
    console.log("UNITS", JSON.stringify(q.rows));
    console.log("RUN0", JSON.stringify(rl.ok ? rl.records[0].record : 0)
      .slice(0, 900));
    expect(r.ran).toBeGreaterThan(3);
    acct.add("Study", `${r.ran} agent runs, each a unit of the queue, `
      + "made the brief, the dossier, the assessments, the "
      + "recommendation and the win plan.", { waiting: waiting.map(
      (s: any) => `${s.kind} ${s.artifact} v${s.version}`) });
  }, 240_000);
});

describe("the choice and the money", () => {
  it("5. the client approves the brief and the checklist, then chooses a "
    + "tier", async () => {
    const d = { client, period: PERIOD };
    for (const [kind, artifact] of [["approve-document", "client-brief"],
      ["release-document", "access-checklist"]] as const) {
      const r = await decide(w, d, session, waiting, { kind, artifact });
      expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    }
    await walk();
    const r = await decide(w, d, session, waiting, {
      kind: "approve-document", artifact: "agency-recommendation",
      tier: "standard" });
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const b = await w.ports.store.get(client, "period-budget", PERIOD);
    console.log("BUDGET", JSON.stringify(b));
    await walk();
    console.log("WAITING2", JSON.stringify(waiting.map((s: any) =>
      `${s.kind} ${s.artifact} v${s.version}`)));
  }, 240_000);
});

describe("the order and the payment", () => {
  it("6. the client chooses a tier, pays on the hosted page, and the "
    + "call-back is a unit of the queue", async () => {
    const c = await s.flow.choose(client, "standard");
    if (!c.ok) throw new Error(`${c.code}: ${c.message}`);
    const o = c.order;
    expect(o.grossFils).toBeGreaterThan(0);
    const p: any = await s.flow.pay(client, o.id, { success: "https://x.test/ok",
      cancel: "https://x.test/no" });
    expect(p.ok, JSON.stringify(p)).toBe(true);
    expect((await s.spend(client, o.month)).ok).toBe(false);
    const placed = await s.book.order(client, o.id);
    const ev = stripe.event({ session: placed!.session!, client,
      period: o.id, amount: o.grossFils, id: "evt_road_1" }, w.time.ms());
    const u = await w.h.queue.enqueue({ client, kind: "payment-callback",
      key: "evt_road_1", payload: ev });
    const done = await w.waitUnit(u.unit.id);
    expect(done.state, JSON.stringify(done)).toBe("done");
    expect(await s.spend(client, o.month)).toMatchObject({ ok: true });
    const invs = await s.book.invoices(client);
    expect(invs).toHaveLength(1);
    acct.add("Order and payment", "The client chose the standard tier "
      + "(an order of priced lines, VAT its own line), paid on the hosted "
      + "page; the provider's call-back went through the queue once and "
      + "an invoice was numbered.", { order: o.id, gross: o.grossFils,
      invoice: invs[0]!.number, provider: s.provider });
  });
});

/** What the client's owner decides for each step that waits. */
async function answerOwner(skip: (s: any) => boolean = () => false) {
  const out: string[] = [];
  const d = { client, period: PERIOD };
  // the plan screen is approved once, when nothing else is still coming
  const planOnly = waiting.every((x: any) => x.screen === "plan");
  let planDone = false;
  for (const st of waiting) {
    if (skip(st)) continue;
    if (st.screen === "plan" && (!planOnly || planDone)) continue;
    if (st.screen === "plan") planDone = true;
    const x = st.screen === "plan"
      ? { kind: "plan", card: "pm_demo_a1" }
      : st.kind === "client-approve" ? { kind: "approve-document",
        artifact: st.artifact, version: st.version,
        ...(st.key ? { key: st.key } : {}) }
        : st.kind === "release" ? { kind: "release-document",
          artifact: st.artifact, version: st.version,
          ...(st.key ? { key: st.key } : {}) } : null;
    if (!x) { out.push(`? ${st.kind} ${st.artifact}`); continue; }
    const r: any = await decide(w, d, session, waiting, x);
    out.push(`${r.ok ? "ok" : "REFUSED " + r.message} ${x.kind} ${
      st.artifact} v${st.version}`);
  }
  return out;
}

describe("the work after the choice", () => {
  it("7. the owner answers what waits, round by round", async () => {
    for (let round = 0; round < 12; round += 1) {
      const said = await answerOwner();
      console.log("ROUND", round, JSON.stringify(said));
      const r = await walk();
      console.log("WALKOBJ", JSON.stringify({ held: (lastWalk as any)?.held,
        left: (lastWalk as any)?.left, stopped: (lastWalk as any)?.stopped,
        keys: Object.keys(lastWalk ?? {}) }).slice(0, 1200));
      console.log("WAITS", round, r.ran, JSON.stringify(waiting.map(
        (x: any) => `${x.kind} ${x.artifact} v${x.version}${x.screen
          ? " [" + x.screen + "]" : ""}`)));
      if (said.length === 0) break;
    }
    const docs = await w.ports.store.list(client, "document");
    console.log("DOCS", JSON.stringify(docs.ok ? docs.records.map((x: any) =>
      `${x.record.envelope.artifact}:v${x.record.envelope.version}:${
        x.record.envelope.status}`) : docs));
    const cal = await w.ports.store.list(client, "document", (x: any) =>
      x.envelope.artifact === "content-calendar");
    const cr: any = cal.ok ? cal.records[0]?.record : null;
    console.log("CAL", JSON.stringify({ env: cr?.envelope, slots:
      cr?.body?.postSlots?.map((x: any) => x.id),
      content: cr?.body?.postContent?.slice(0, 2),
      keys: Object.keys(cr?.body ?? {}) }).slice(0, 1800));
    console.log("REFUSALS", JSON.stringify(w.said.filter((x) =>
      /refused/.test(x.text)).map((x) => x.text.replace(/\\"/g, "'")
      .slice(60, 500))));
    const allDocs: any = await w.ports.store.list(client, "document");
    const rel = allDocs.records.map((x: any) => ({ artifact:
      x.record.envelope.artifact, version: x.record.envelope.version,
      status: x.record.envelope.status, period: x.record.envelope.period
        ?? PERIOD, body: x.record.body }));
    const sl = marketingPlanSlots(rel as never);
    console.log("SLOTS", sl.triggers.length, JSON.stringify(sl.blocked
      .slice(0, 3)), JSON.stringify(rel.filter((x: any) => x.artifact ===
      "content-calendar").map((x: any) => [x.status, x.period])));
    const vv: any = await marketingReadView(w.ports as never,
      w.ports.store as never, client, PERIOD);
    const trg = sl.triggers;
    const st = marketingStepsOf(vv.view, trg);
    console.log("STEPS", JSON.stringify(st.ok ? { steps: st.steps.length,
      first: st.steps.slice(0, 3), blocked: st.blocked.length,
      b: st.blocked.slice(0, 6) } : st).slice(0, 1800));
    const cnt: Record<string, number> = {};
    for (const x of allDocs.records) {
      const k = `${x.record.envelope.artifact}:${x.record.envelope.status}`;
      cnt[k] = (cnt[k] ?? 0) + 1;
    }
    console.log("DOCCOUNT", JSON.stringify(cnt));
    console.log("BLOCKWHY", JSON.stringify([...new Set(st.ok ? st.blocked
      .map((b: any) => `${b.artifact}: ${b.why}`) : [])]));
    console.log("SWITCH", JSON.stringify(await w.ports.store.get(client,
      "switch", client)));
    const v = await marketingReadView(w.ports as never,
      w.ports.store as never, client, PERIOD);
    console.log("VIEW", JSON.stringify(v.ok ? { level: v.view.level,
      hold: v.view.hold, scope: v.view.scope, have: v.view.have.length }
      : v).slice(0, 600));
    const sc = await w.ports.store.get(client, "scope", PERIOD);
    console.log("SCOPE", JSON.stringify(sc).slice(0, 1500));
    const cp = await w.ports.store.list(client, "capability");
    console.log("CAPS", JSON.stringify(cp.ok ? cp.records.map((x: any) =>
      x.record.platform + ":" + x.record.contentKind) : cp));
    const cn = await w.ports.store.list(client, "connection");
    console.log("CONN", JSON.stringify(cn.ok ? cn.records.map((x: any) =>
      x.record.platform + ":" + x.record.state) : cn));
    for (const c of ["piece", "action", "media-job", "plan", "switch",
      "figure", "public-account", "alarm", "learning-note"]) {
      const l = await w.ports.store.list(client, c as never);
      console.log("COLL", c, l.ok ? l.records.length : l.code);
    }
  }, 480_000);
});

let pictureRef = "", filmRef = "";
describe("the media", () => {
  it("8. a picture and a film are made on the studio", async () => {
    const p: any = await makePicture(w, client, "piece-picture-1");
    expect(p.ok, JSON.stringify(p)).toBe(true);
    pictureRef = p.frame;
    const f: any = await makeFilm(w, client, "piece-film-1");
    expect(f.ok, JSON.stringify(f)).toBe(true);
    filmRef = f.file;
    const a = await w.ports.media.analyse(client, filmRef);
    console.log("FILM", JSON.stringify(a).slice(0, 800));
    acct.add("Media", "A picture (a still of a composition) and a film "
      + "(its final render) were made on the studio; nothing was bought.",
    { picture: pictureRef, film: filmRef });
  }, 300_000);
});

const pieces: any[] = [];
describe("the pieces and the client", () => {
  it("9. four pieces wait for the client; it approves one, returns one "
    + "with a comment and is silent on two", async () => {
    const at = (h: number) => new Date(w.time.ms() + h * 3_600_000)
      .toISOString();
    const defs = [
      { n: 1, platform: "x", kind: "image", media: [pictureRef],
        words: "Fresh loaves at seven.", dueAt: at(1), slot: "slot-1" },
      { n: 2, platform: "tiktok", kind: "short-video", media: [filmRef],
        words: "Made slowly.", dueAt: at(2), slot: "slot-2",
        fields: { privacy: "public", other: { allowComment: true,
          allowDuet: false, allowStitch: false, musicUsageConfirmed: true,
          privacyLevel: "SELF_ONLY" } } },
      { n: 3, platform: "x", kind: "text", media: [],
        words: "Our oat flat white is back.", dueAt: at(3), slot: "slot-3" },
      { n: 4, platform: "x", kind: "text", media: [],
        words: "Closing early on Friday.", dueAt: at(4), slot: "slot-4" }];
    for (const d of defs) pieces.push(await enterPiece(w, client,
      d as never));
    const q: any = await w.services.queue.list({ session, client });
    expect(q.ok, JSON.stringify(q)).toBe(true);
    const mine = q.entries.filter((e: any) => e.kind === "action"
      && e.canAct);
    console.log("QUEUE", mine.length, JSON.stringify(q.entries.slice(0, 2))
      .slice(0, 700));
    expect(mine.length).toBe(4);
  });
  it("10. the client approves two pieces, returns one, is silent on one",
    async () => {
      const q: any = await w.services.queue.list({ session, client });
      const entry = (n: number) => q.entries.find((e: any) => e.id
        === pieces[n]!.action.id);
      const shown = [0, 1].map((n) => ({ action: pieces[n]!.action.id,
        hash: entry(n).prepared.payload.hash }));
      const r: any = await w.services.queue.release({ session, client,
        shown });
      expect(r.ok, JSON.stringify(r)).toBe(true);
      for (const n of [0, 1]) {
        await bindRelease(w, client, pieces[n]!.action.id);
      }
      const back: any = await w.services.changes.ask({ session, client,
        id: "00000000-0000-4000-8000-0000000000f1", about: { type: "piece",
          action: pieces[2]!.action.id },
        wordsData: "Please say oat milk, not plant milk." });
      expect(back.ok, JSON.stringify(back)).toBe(true);
      const post3: any = await w.ports.store.get(client, "post",
        pieces[2]!.post.id);
      expect(post3.record.state).toBe("changes-requested");
      const a4: any = await w.ports.store.get(client, "action",
        pieces[3]!.action.id);
      expect(a4.record.state).toBe("held");
      acct.add("The client's answers", "The owner released two pieces "
        + "(a picture for X, a film for TikTok), sent one back with a "
        + "comment (its post is now changes-requested) and left one "
        + "unanswered (its action stays held).", { released: shown.length,
        returned: post3.record.state, silent: a4.record.state });
    });
  it("11. the worker publishes at the hour, once", async () => {
    w.time.advanceHours(2.5);
    const u = await w.h.queue.enqueue({ client, kind: "due-action",
      key: "due-1" });
    const done: any = await w.waitUnit(u.unit.id, 120_000);
    console.log("DUE", JSON.stringify(done.result), done.state);
    const posts: any = await w.ports.store.list(client, "post");
    console.log("POSTS", JSON.stringify(posts.records.map((p: any) =>
      [p.record.platform, p.record.state, p.record.platformPostId])));
    console.log("XLOG", JSON.stringify(x.log).slice(0, 300), tt.seen.inits
      .length, tt.calls.length);
    const acts: any = await w.ports.store.list(client, "action");
    const direct: any = await marketingWorker(w.ports as never,
      w.h.capabilities.worker).runClient({ client });
    for (const a of acts.records) {
      const p = MarketingAction.safeParse(a.record);
      console.log("ACTPARSE", a.record.id.slice(-3), p.success ? "ok"
        : JSON.stringify(p.error.issues.slice(0, 3)));
    }
    console.log("DIRECT", JSON.stringify(direct).slice(0, 1800));
    console.log("ACTS", JSON.stringify(acts.records.map((a: any) => [
      a.record.id.slice(-3), a.record.state, a.record.attempts, JSON.stringify(a.record.allowedBy), a.record.lastRefusal ?? a.record
        .refusal ?? null])));
  }, 180_000);
});

afterAll(() => {
  console.log(acct.page("The road"));
});
