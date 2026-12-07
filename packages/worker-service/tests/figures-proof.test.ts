// Phase 5 part D, scripted, no model, no live call: thirty days of a
// made-up client's readings through a scripted connector with two days
// failing; twelve posts read on schedule at 1, 24 and 72 hours and 7
// days; a judgement of each kind; one learning note held to its
// evidence; each alarm raised once and answered or escalated; the hour
// by each of its four routes; the targets against the actuals with a
// behind week.
import { describe, expect, it } from "vitest";
import { marketingCalendarCitesNote }
  from "@payroll/engine/marketing";
import {
  marketingMemoryHost, type MarketingConnector,
} from "@payroll/marketing/marketing";
import { runJobs, type JobEnv } from "../src/jobs";
import { memoryRecords } from "../src/records";
import { serviceSettings } from "../src/settings";
import {
  answerAlarm, figuresJobs, hourToPost, writeLearningNote,
} from "../src";
import { dayPlus, gulfDay, isoWeekOf } from "../src/figures-time";
import type { JobPorts } from "../src/types";

const C = "demo-bakery";
const uid = (n: number) =>
  `00000000-0000-4000-8000-${(0xb00000 + n).toString(16).padStart(12, "0")}`;
const gulfAt = (day: string, h: number) => new Date(Date.parse(
  `${day}T00:00:00Z`) + (h - 4) * 3_600_000).toISOString();
const HOURS = { "1h": 1, "24h": 24, "72h": 72, "7d": 168 };

// Twelve reels, one every two days from 2 November, at 19:30 Gulf.
const FINAL = [100, 100, 100, 100, 100, 100, 200, 30, 140, 150, 140, 90];
const TEXT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) =>
  [5, 6, 8, 9, 10].includes(i)
    ? "Question for you today: which flavour next" : "New today at the shop");
const postedAt = (i: number) =>
  gulfAt(dayPlus("2026-11-02", i * 2), 19.5).replace(/:00.000Z$/, ":00.000Z");
const FAIL_IG = new Set(["2026-11-10", "2026-11-11"]);
const FAIL_FB = new Set(["2026-11-28", "2026-11-29", "2026-11-30"]);

function script(now: () => string, failedOnce: Set<string>) {
  return async (_c: string, i: any) => {
    if (i.question === "audiences") {
      return i.platform === "tiktok" ? { ok: false as const,
        code: "operation-not-offered" as const, message: "no hours" }
        : { ok: true as const, answer: { asData: true as const,
          platform: i.platform, data: { audience: { onlineFollowers:
            { 14: 90, 16: 70, 3: 5 } } } } };
    }
    const fail = i.platform === "instagram" ? FAIL_IG : FAIL_FB;
    if (i.from === i.to && fail.has(i.from)) {
      const once = i.platform === "instagram" && i.from === "2026-11-10";
      if (!once || !failedOnce.has(i.from)) {
        if (once) failedOnce.add(i.from);
        return { ok: false as const, code: "platform-error" as const,
          message: `${i.platform} was down on ${i.from}` };
      }
    }
    const days = [];
    for (let d = i.from; d <= i.to; d = dayPlus(d, 1)) {
      const low = d >= "2026-11-23" && d <= "2026-11-29";
      days.push({ day: d, figures: { reach: low ? 60 : 110, views: 300,
        total_interactions: 12 } });
    }
    const posts = FINAL.map((reach, n) => {
      const hrs = (Date.parse(now()) - Date.parse(postedAt(n))) / 3_600_000;
      const f = hrs >= 168 ? 1.1 : hrs >= 72 ? 1 : hrs >= 24 ? 0.6 : 0.1;
      return { id: `ig-${n + 1}`, kind: "reel", postedAt: postedAt(n),
        figures: { reach: Math.round(reach * f), likes: 3 } };
    });
    return { ok: true as const, answer: { asData: true as const,
      platform: i.platform, data: { days, posts, notRead: [{
        what: "profile visits, by day", why: "ended on 8 January 2025" }] } } };
  };
}

async function setup() {
  const host = marketingMemoryHost();
  const store = host.ports.store;
  const t = { now: gulfAt("2026-11-02", 6) };
  const put = async (c: any, r: any) => {
    const x = await store.create(C, c, r);
    if (!x.ok) throw new Error(`${c}: ${(x as any).message}`);
  };
  for (const [platform, lapsesOn] of [["instagram", "2026-12-03"],
    ["facebook", undefined], ["tiktok", undefined]] as const) {
    await put("connection", { client: C, platform, wayIn: "operator-app",
      accountLabelData: "demo-account", state: "linked",
      secretRef: "secret:demo:abcd1234", ...(lapsesOn ? { lapsesOn } : {}),
      consents: [], updatedAt: "2026-11-01T06:00:00.000Z" });
  }
  const row = { measure: "Reach", platform: "instagram", unit: "count",
    baseline: { value: 3000, spanDays: 28, reading: "28 days, scaled" },
    low: { d30: 3300, d60: 3600, d90: 3900 },
    high: { d30: 3600, d60: 4200, d90: 4800 },
    basis: "an estimate from the account's own 28 days",
    readBy: "daily reach" };
  await put("targets", { client: C, period: "2026-11", version: 1,
    startsOn: "2026-11-01", tiers: [{ tier: "standard", rows: [row],
      noBasisYet: [] }], chosen: "standard",
    computedAt: "2026-11-01T06:00:00.000Z" });
  for (let i = 0; i < 12; i++) {
    await put("post", { id: uid(i + 1), client: C, platform: "instagram",
      kind: "short-video", builtFrom: [{ artifact: "content-calendar",
        version: 1 }],
      media: ["media/a.mp4"], words: TEXT[i],
      // scheduled three days before it went out: figures follow the
      // time it was published, not the time it was due
      dueAt: new Date(Date.parse(postedAt(i)) - 3 * 86_400_000)
        .toISOString(), publishedAt: postedAt(i),
      state: "public", platformPostId: `ig-${i + 1}`, platformFields: {} });
  }
  const read = script(() => t.now, new Set());
  const deps = { store, read: read as MarketingConnector["read"],
    now: async () => t.now };
  const figures = figuresJobs(deps);
  const ports: JobPorts = { ...figures, startTrendWatch: async () =>
    ({ ok: true }), refreshRivals: async () => ({ ok: true }) } as never;
  const env: JobEnv = { host: { ports: { store, clock: host.ports.clock,
    audit: host.ports.audit, notify: host.ports.notify },
  run: host.capabilities.run, walk: async () => ({ ok: false,
    message: "no walk" }) } as never, ports, records: memoryRecords(),
  settings: serviceSettings(), owner: "proof" };
  const tick = async (at: string) => { t.now = at; await runJobs(env, C, at); };
  return { store, deps, tick, t, host };
}

async function timeline(s: Awaited<ReturnType<typeof setup>>,
  from: string, to: string) {
  for (let d = from; d <= to; d = dayPlus(d, 1)) {
    for (const m of [0, 20, 80, 320]) {
      await s.tick(new Date(Date.parse(gulfAt(d, 6)) + m * 60_000)
        .toISOString());
    }
  }
}

const days30 = Array.from({ length: 30 }, (_, i) =>
  dayPlus("2026-11-01", i));

describe("figures every day, each post at 72 hours, and alarms", () => {
  it("keeps thirty days and reads twelve posts on schedule", async () => {
    const s = await setup();
    for (const d of days30) {
      const at = gulfAt(dayPlus(d, 1), 6);
      for (const m of [0, 20, 80, 320]) {
        await s.tick(new Date(Date.parse(at) + m * 60_000).toISOString());
      }
    }
    // keep going until the last post has its 7-day reading
    for (let d = "2026-12-02"; d <= "2026-12-08"; d = dayPlus(d, 1)) {
      await s.tick(gulfAt(d, 6));
      await s.tick(gulfAt(d, 12));
    }
    const ig = await s.store.range(C, "daily-reading", {
      from: "instagram/2026-11-01", to: "instagram/2026-11-30", limit: 400 });
    expect(ig.ok && ig.records).toHaveLength(30);
    const by = new Map((ig.ok ? ig.records : []).map((r) =>
      [r.record.day, r.record]));
    // one failing day came back on the service's own retry
    expect(by.get("2026-11-10")?.state).toBe("read");
    // the other stays a failed reading with its reason: never a zero
    const bad = by.get("2026-11-11")!;
    expect(bad.state).toBe("failed");
    expect(bad.figures).toBeUndefined();
    expect(bad.failure).toMatchObject({ attempts: 3 });
    expect(bad.failure?.reason).toContain("was down");
    const good = by.get("2026-11-02")!;
    expect(good.figures?.reach).toBe(110);
    expect(good.figures?.profileVisits).toEqual({
      notGiven: "ended on 8 January 2025" });
    // each post at each mark, once
    const marks = await s.store.list(C, "post-reading");
    expect(marks.ok && marks.records).toHaveLength(48);
    for (const [mark, h] of Object.entries(HOURS)) {
      const r = await s.store.get(C, "post-reading", `${uid(3)}/${mark}`);
      expect(r.ok && r.record.state).toBe("read");
      expect(r.ok && Date.parse(r.record.dueAt)).toBe(
        Date.parse(postedAt(2)) + h * 3_600_000);
    }
    const one = await s.store.get(C, "post-reading", `${uid(7)}/1h`);
    const day3 = await s.store.get(C, "post-reading", `${uid(7)}/72h`);
    expect(one.ok && one.record.figures?.reach).toBe(20);
    expect(day3.ok && day3.record.figures?.reach).toBe(200);
  }, 120_000);

  it("judges, raises each alarm once, answers and escalates", async () => {
    const s = await setup();
    await timeline(s, "2026-11-02", "2026-11-21");
    const early = await s.store.get(C, "alarm", `post-behind/${uid(8)}`);
    expect(early.ok && early.record.answer).toBeUndefined();
    // the post alarm is answered in time with an action; a second
    // answer is refused
    expect(await answerAlarm(s.deps, C, "post-behind", uid(8),
      { kind: "action", words: "Moved the next reels to 19:30." }))
      .toBe(true);
    expect(await answerAlarm(s.deps, C, "post-behind", uid(8),
      { kind: "reason", words: "a second answer is refused" }))
      .toBe(false);
    await timeline(s, "2026-11-22", "2026-12-09");
    const j = await s.store.list(C, "post-judgement");
    const v = new Map((j.ok ? j.records : []).map((x) =>
      [x.record.post, x.record]));
    expect([1, 2, 3, 4, 5].map((n) => v.get(uid(n))?.verdict))
      .toEqual(Array(5).fill("too-few-to-judge"));
    expect(v.get(uid(6))?.verdict).toBe("as-expected");
    expect(v.get(uid(7))).toMatchObject({ verdict: "ahead", actual: 200,
      median: 100 });
    expect(v.get(uid(8))?.verdict).toBe("behind");
    expect(v.get(uid(8))?.peers).toHaveLength(7);
    // one alarm of each kind, each raised once
    const a = await s.store.list(C, "alarm");
    const keys = (a.ok ? a.records : []).map((x) => x.record)
      .map((x) => `${x.kind}/${x.subject}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain(`post-behind/${uid(8)}`);
    expect(keys).toContain("week-behind/instagram/Reach/2026-W48");
    expect(keys).toContain("days-not-read/facebook/2026-11-28");
    expect(keys).toContain("grant-lapse/instagram/2026-12-03");
    expect(keys.filter((k) => k.startsWith("post-behind"))).toHaveLength(1);
    // the week's alarm was not answered: it went to the operations
    // manager; the answered one did not
    const week = await s.store.get(C, "alarm",
      "week-behind/instagram/Reach/2026-W48");
    expect(week.ok && week.record).toMatchObject({
      escalatedTo: "operations-manager", owner: "account-manager" });
    expect(week.ok && week.record.escalatedAt).toBeTruthy();
    const post = await s.store.get(C, "alarm", `post-behind/${uid(8)}`);
    expect(post.ok && post.record.escalatedAt).toBeUndefined();
    expect(post.ok && post.record.answer?.kind).toBe("action");
    // the client reads it in plain words
    expect(week.ok && week.record.clientWords).toContain("path");
  }, 120_000);

  it("shows the targets against the actuals with a behind week",
    async () => {
      const s = await setup();
      for (const d of days30) {
        await s.tick(gulfAt(dayPlus(d, 1), 6));
        await s.tick(gulfAt(dayPlus(d, 1), 8));
      }
      const st = await s.store.get(C, "standing", "instagram/Reach");
      expect(st.ok && st.record).toMatchObject({ day: "2026-11-30",
        standing: "behind" });
      expect(st.ok && st.record.reason).toContain("days");
      expect(st.ok && st.record.actual).toBeLessThan(
        (st.ok ? st.record.pathLow : 0) ?? 0);
    }, 120_000);

  it("writes one learning note held to its evidence", async () => {
    const s = await setup();
    for (const d of days30) {
      await s.tick(gulfAt(dayPlus(d, 1), 6));
      await s.tick(gulfAt(dayPlus(d, 1), 8));
    }
    for (let d = "2026-12-02"; d <= "2026-12-08"; d = dayPlus(d, 1)) {
      await s.tick(gulfAt(d, 6));
    }
    const weeks = new Set([...Array(12).keys()].map((i) =>
      isoWeekOf(gulfDay(postedAt(i)))));
    let written = 0;
    for (const w of weeks) {
      if ((await writeLearningNote(s.deps, C, w)).ok) written += 1;
    }
    expect(written).toBeGreaterThan(0);
    const all = await s.store.list(C, "learning-note");
    const notes = all.ok ? all.records.map((x) => x.record) : [];
    expect(notes.length).toBe(written);
    const judged = await s.store.list(C, "post-judgement");
    const ids = new Set((judged.ok ? judged.records : [])
      .map((x) => x.record.post));
    for (const n of notes) {
      expect(n.signedBy).toBe("marketing-analyst");
      for (const f of n.findings) {
        expect(f.posts.every((p) => ids.has(p))).toBe(true);
        if (f.strength === "finding") expect(f.posts.length)
          .toBeGreaterThanOrEqual(5);
      }
    }
    expect(notes.some((n) => n.findings.some((f) =>
      f.strength === "early-sign"))).toBe(true);
    // a second note for the same week is refused: written once
    const again = await writeLearningNote(s.deps, C,
      notes[0]!.week);
    expect(again.ok).toBe(false);
    // the next calendar cites it or says why not
    const cal = { reservePosts: { changesSinceLastVersion: [
      `learning-note/${notes[0]!.week}: evening reels first, hooks as asked`
    ] } };
    expect(marketingCalendarCitesNote(cal, notes[0]!.week)).toBe(true);
    expect(marketingCalendarCitesNote({ reservePosts: {
      changesSinceLastVersion: ["no change"] } }, notes[0]!.week))
      .toBe(false);
  }, 120_000);

  it("answers the hour by each of its four routes", async () => {
    const s = await setup();
    for (const d of days30) {
      await s.tick(gulfAt(dayPlus(d, 1), 6));
      await s.tick(gulfAt(dayPlus(d, 1), 8));
    }
    for (let d = "2026-12-02"; d <= "2026-12-08"; d = dayPlus(d, 1)) {
      await s.tick(gulfAt(d, 6));
    }
    // the platform gives the hours (UTC 14, 16 read as Gulf 18, 20)
    const a = await hourToPost(s.deps, C, "instagram");
    expect(a).toMatchObject({ route: "audience-hours", hours: [18, 20] });
    // none given: the account's own twelve posts, by hour
    const noAudience = { ...s.deps, read: (async (c: string, i: any) =>
      i.question === "audiences" ? { ok: false, code: "platform-error",
        message: "no hours" } : (s.deps.read as any)(c, i)) as never };
    const own = await hourToPost(noAudience, C, "instagram");
    expect(own).toMatchObject({ route: "own-results", hours: [19] });
    // a platform with no posts of its own and no leaders: the pack
    const none = await hourToPost(noAudience, C, "tiktok");
    expect(none).toMatchObject({ route: "pack-default", hours: [12, 19] });
    // twenty public posts of the leaders on it
    for (let i = 0; i < 24; i++) {
      const r = await s.store.create(C, "public-post", {
        platform: "tiktok", handle: "leader.one", id: `lead${i}`,
        address: `https://example.org/p/${i}`,
        postedAt: gulfAt(dayPlus("2026-11-01", i), i % 2 ? 21 : 13),
        kind: "video", views: i % 2 ? 900 : 100,
        readAt: "2026-12-01T06:00:00.000Z",
        source: { kind: "provider", providerData: "scripted" } });
      expect(r.ok).toBe(true);
    }
    const lead = await hourToPost(noAudience, C, "tiktok");
    expect(lead).toMatchObject({ route: "leaders", hours: [13, 21] });
  }, 120_000);
});
