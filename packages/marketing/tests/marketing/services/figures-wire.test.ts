// The figures joined to the rest: a calendar must answer a signed
// learning note and state only the range the targets state; two tools
// answer an alarm and write a note, each refusing other callers; the
// orchestrator has a step for each open alarm and for the week's note.
import { describe, expect, it } from "vitest";
import {
  MARKETING_TOOLS, marketingHiddenNameIn, type MarketingAlarm,
} from "@payroll/contract";
import { marketingIsoWeekOf } from "@payroll/engine/marketing";
import {
  marketingExpectedForPost, marketingFigureSteps, marketingMemoryHost,
} from "../../../src/marketing";
import { marketingCalendarCheck }
  from "../../../src/marketing/services/toolhost-calendar";
import {
  marketingToolAlarm, marketingToolNote,
} from "../../../src/marketing/services/toolhost-figures";
import { m2aRig } from "./m2a-kit";
import { calendarBody, planned } from "./w1-kit";

const C = "demo-bakery";
const uid = (n: number) =>
  `00000000-0000-4000-8000-${(0xc00000 + n).toString(16).padStart(12, "0")}`;
const NOW = "2026-12-14T06:00:00.000Z";
const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

function rig(agent = "social-media-manager") {
  const host = marketingMemoryHost();
  const env = { ports: host.ports, flagger: {} as never, opts: {} as never,
    run: { client: C, agent, task: { period: "2026-12-01-31d", client: C,
      agent },
      step: {} } } as any;
  return { host, store: host.ports.store, env };
}

const submit = (body: unknown) => ({ as: "for-review" as const,
  document: { envelope: { artifact: "content-calendar" }, body } }) as any;

const firstDay = (b: any) => b.postSlots.map((s: any) =>
  String(s.slot).slice(0, 10)).sort()[0] as string;
const weekBefore = (b: any) => marketingIsoWeekOf(
  new Date(Date.parse(`${firstDay(b)}T00:00:00Z`) - 7 * 86_400_000)
    .toISOString().slice(0, 10));

async function note(store: any, week: string) {
  const r = await store.create(C, "learning-note", { client: C, week,
    signedBy: "marketing-analyst", signedAt: NOW, findings: [{
      about: "hour", label: "18:00 to 20:59", direction: "better",
      strength: "early-sign", posts: [uid(1), uid(2)], figures: "2 posts",
      says: "evenings did better" }] });
  expect(r.ok).toBe(true);
}

const withNote = (b: any, n: unknown) => ({ ...b, calendarHeader: {
  ...b.calendarHeader, learningNote: n } });

describe("the calendar and the learning note", () => {
  it("is not held when no note exists", async () => {
    const { store, env } = rig();
    expect(await marketingCalendarCheck(env, store,
      submit(calendarBody()))).toBeNull();
  });
  it("is held when a signed note of the week before is ignored",
    async () => {
      const { store, env } = rig();
      const b = calendarBody();
      await note(store, weekBefore(b));
      const held = await marketingCalendarCheck(env, store, submit(b));
      expect(held?.message).toContain("held");
      expect(held?.message).toContain(weekBefore(b));
      expect(held?.message).toContain("calendarHeader.learningNote");
    });
  it("passes when it cites the note, or says why not", async () => {
    const { store, env } = rig();
    const b = calendarBody();
    const w = weekBefore(b);
    await note(store, w);
    const line = "two reels moved to the evening window";
    expect(await marketingCalendarCheck(env, store, submit(withNote(b,
      { week: w, applied: true, line })))).toBeNull();
    expect(await marketingCalendarCheck(env, store, submit(withNote(b,
      { week: w, applied: false,
        line: "not used: the client fixed the slots" })))).toBeNull();
    expect(await marketingCalendarCheck(env, store, submit(withNote(b,
      { week: "2026-W01", applied: true, line })))).not.toBeNull();
  });
  it("holds against the latest note before the calendar", async () => {
    const { store, env } = rig();
    const b = calendarBody();
    await note(store, "2026-W01");
    const held = await marketingCalendarCheck(env, store, submit(b));
    expect(held?.message).toContain("2026-W01");
  });
  it("is never refused for naming the note, because the week is a "
    + "field and not prose", () => {
    const text = JSON.stringify(withNote(calendarBody(), { week: "2026-W48",
      applied: true, line: "the learning note led two reels to evenings" }));
    expect(marketingHiddenNameIn(text)).toBeNull();
    expect(marketingHiddenNameIn("learning_note")).toBe("learning_note");
    expect(marketingHiddenNameIn("a learning-note/2026-W48 id")).toBeNull();
  });
});

describe("a stated expected range", () => {
  const workings = (low: number, high: number) => [{ measure: "Unpaid reach",
    platform: "instagram", formula: "x", inputs: [{
      name: "reach of one reel post", low, high, source: "own results" }] }];
  async function withTargets(store: any, w: unknown) {
    const row = { measure: "Reach", platform: "instagram", unit: "count",
      baseline: { value: 3000, spanDays: 28, reading: "28 days" },
      low: { d30: 3300, d60: 3600, d90: 3900 },
      high: { d30: 3600, d60: 4200, d90: 4800 },
      basis: "an estimate from the account's own days", readBy: "daily" };
    const r = await store.create(C, "targets", { client: C,
      period: "2026-12-01-31d", version: 1, startsOn: "2026-12-01",
      tiers: [{ tier: "standard", rows: [row], noBasisYet: [],
        workings: w }], computedAt: NOW });
    expect(r.ok).toBe(true);
  }
  const withExpected = (e: object) => {
    const b = calendarBody();
    return { ...b, postSlots: b.postSlots.map((s: any) => ({ ...s,
      platform: "instagram" })), postContent: b.postContent.map(
      (r: any, i: number) => i === 0 ? { ...r, expected: e } : r) };
  };
  it("is held unless the targets state it for the kind", async () => {
    const { store, env } = rig();
    await withTargets(store, workings(80, 200));
    const e = { low: 80, high: 200, basis: "the targets' reel reach" };
    expect(await marketingCalendarCheck(env, store,
      submit(withExpected(e)))).toBeNull();
    const held = await marketingCalendarCheck(env, store, submit(
      withExpected({ ...e, high: 900 })));
    expect(held?.message).toContain("expected range");
  });
  it("is held where there are no targets at all", async () => {
    const { store, env } = rig();
    const held = await marketingCalendarCheck(env, store, submit(
      withExpected({ low: 1, high: 2, basis: "invented" })));
    expect(held).not.toBeNull();
  });
});

const alarm = (over: Partial<MarketingAlarm> = {}): MarketingAlarm => ({
  client: C, kind: "post-behind", subject: uid(8), raisedAt: NOW,
  answerBy: "2026-12-15T06:00:00.000Z", figures: "reach 30 of a median 100",
  clientWords: "A post did less than usual.", owner: "account-manager",
  ...over });

describe("alarm_answer", () => {
  const input = (more = {}) => ({ client: C, kind: "post-behind",
    subject: uid(8), answer: { kind: "action",
      words: "Moved the next reels to the evening window." }, ...more });
  it("is a tool of the contract with a shape that refuses a thin answer",
    () => {
      const p = MARKETING_TOOLS.alarm_answer.input;
      expect(p.safeParse(input()).success).toBe(true);
      expect(p.safeParse(input({ answer: { kind: "action", words: "ok" } }))
        .success).toBe(false);
      expect(p.safeParse({ ...input(), who: "me" }).success).toBe(false);
    });
  it("lets the account manager answer once", async () => {
    const { store, env } = rig("account-manager");
    await store.create(C, "alarm", alarm());
    const r = ask(await marketingToolAlarm(env, input() as never));
    expect(r.ok).toBe(true);
    const got = await store.get(C, "alarm", `post-behind/${uid(8)}`);
    expect(got.ok && got.record.answer).toMatchObject({
      by: "account-manager", kind: "action" });
    const again = ask(await marketingToolAlarm(env, input() as never));
    expect(again.ok).toBe(false);
    expect(again.message).toContain("already-decided");
  });
  it("refuses every other caller, and another client", async () => {
    for (const agent of ["copywriter", "marketing-analyst",
      "managing-director", "social-media-manager"]) {
      const { store, env } = rig(agent);
      await store.create(C, "alarm", alarm());
      const r = ask(await marketingToolAlarm(env, input() as never));
      expect(r.ok).toBe(false);
      expect(r.message).toContain("not-your-document");
    }
    const { store, env } = rig("account-manager");
    await store.create(C, "alarm", alarm());
    const o = ask(await marketingToolAlarm(env, input(
      { client: "demo-cafe" }) as never));
    expect(o.message).toContain("other-client");
  });
  it("gives an escalated alarm to the operations manager alone",
    async () => {
      const esc = alarm({ escalatedAt: NOW,
        escalatedTo: "operations-manager" });
      const a = rig("account-manager");
      await a.store.create(C, "alarm", esc);
      expect(ask(await marketingToolAlarm(a.env, input() as never)).message)
        .toContain("sent up");
      const o = rig("operations-manager");
      await o.store.create(C, "alarm", esc);
      expect(ask(await marketingToolAlarm(o.env, input() as never)).ok)
        .toBe(true);
      const early = rig("operations-manager");
      await early.store.create(C, "alarm", alarm());
      expect(ask(await marketingToolAlarm(early.env, input() as never))
        .message).toContain("only once it was sent up");
    });
});

describe("learning_note", () => {
  it("is for the analyst alone, and only for its own client", async () => {
    const input = { client: C, week: "2026-W48" };
    expect(MARKETING_TOOLS.learning_note.input.safeParse(input).success)
      .toBe(true);
    expect(MARKETING_TOOLS.learning_note.input.safeParse({ ...input,
      findings: [] }).success).toBe(false);
    const other = rig("account-manager");
    expect(ask(await marketingToolNote(other.env, input as never)).message)
      .toContain("not-your-document");
    const mine = rig("marketing-analyst");
    expect(ask(await marketingToolNote(mine.env, { ...input,
      client: "demo-cafe" } as never)).message).toContain("other-client");
  });
  it("refuses a week with nothing judged, and writes nothing", async () => {
    const { store, env } = rig("marketing-analyst");
    const r = ask(await marketingToolNote(env, { client: C,
      week: "2026-W48" } as never));
    expect(r.ok).toBe(false);
    expect(r.message).toContain("not-ready");
    const l = await store.list(C, "learning-note");
    expect(l.ok && l.records).toEqual([]);
  });
});

describe("the orchestrator's steps for the figures", () => {
  it("has a step for each open alarm, by whose it is now", async () => {
    const { store } = rig();
    await store.create(C, "alarm", alarm());
    await store.create(C, "alarm", alarm({ kind: "week-behind",
      subject: "instagram/Reach/2026-W48", escalatedAt: NOW,
      escalatedTo: "operations-manager" }));
    await store.create(C, "alarm", alarm({ kind: "grant-lapse",
      subject: "instagram/2026-12-20", answer: { by: "account-manager",
        at: NOW, kind: "reason", words: "The client renewed it today." } }));
    const s = await marketingFigureSteps(store, C, "2026-12-01-31d", NOW);
    expect(s.map((x) => `${x.artifact} ${x.by}`).sort()).toEqual([
      "escalation account-manager", "escalation operations-manager"]);
    expect(new Set(s.map((x) => x.key)).size).toBe(2);
    expect(s.every((x) => /^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/.test(x.key!)))
      .toBe(true);
  });
  it("gives the analyst a weekly step until the week has its note",
    async () => {
      const { store } = rig();
      // the week before the one that holds NOW (Monday 14 December)
      const week = "2026-W50";
      expect(marketingIsoWeekOf("2026-12-14")).toBe("2026-W51");
      const post = { id: uid(1), client: C, platform: "instagram",
        kind: "short-video", builtFrom: [{ artifact: "content-calendar",
          version: 1 }], media: ["media/a.mp4"], words: "hello there",
        dueAt: "2026-12-08T15:30:00.000Z", state: "public",
        platformPostId: "ig-1", platformFields: {} };
      expect((await store.create(C, "post", post)).ok).toBe(true);
      expect((await store.create(C, "post-judgement", { client: C,
        post: uid(1), platform: "instagram", kind: "short-video",
        judgedAt: NOW, verdict: "as-expected", measure: "reach",
        actual: 100, median: 100, peers: [], reason: "100 against 100" }))
        .ok).toBe(true);
      const s = await marketingFigureSteps(store, C, "2026-12-01-31d", NOW);
      expect(s).toEqual([expect.objectContaining({ artifact: "learning-log",
        by: "marketing-analyst", key: week })]);
      await store.create(C, "learning-note", { client: C, week,
        signedBy: "marketing-analyst", signedAt: NOW, findings: [{
          about: "kind", label: "short-video", direction: "better",
          strength: "early-sign", posts: [uid(1), uid(2)],
          figures: "2 posts", says: "reels did better" }] });
      expect(await marketingFigureSteps(store, C, "2026-12-01-31d", NOW))
        .toEqual([]);
    });
});

describe("the published time", () => {
  it("the post holds it only once public, and the judge finds the range",
    async () => {
      const { store } = rig();
      const base = { id: uid(5), client: C, platform: "instagram",
        kind: "short-video", builtFrom: [{ artifact: "content-calendar",
          version: 1 }], media: ["m.mp4"], words: "x y", dueAt: NOW,
        state: "scheduled", platformFields: {} };
      expect((await store.create(C, "post", { ...base,
        publishedAt: NOW })).ok).toBe(false);
      expect((await store.create(C, "post", { ...base, state: "public",
        platformPostId: "p1", publishedAt: NOW })).ok).toBe(true);
      expect(await marketingExpectedForPost(store, C, { platform:
        "instagram", kind: "short-video" })).toBeUndefined();
    });
});

describe("the judge's expectation from the calendar", () => {
  it("is the range of the row for the post's kind and platform",
    async () => {
      const r = await m2aRig();
      const b = calendarBody();
      const body = { ...b, postSlots: b.postSlots.map((s: any) =>
        ({ ...s, platform: "instagram" })), postContent:
        b.postContent.map((x: any, i: number) => i === 0 ? { ...x,
          expected: { low: 80, high: 200, basis: "the targets" } } : x) };
      await planned(r, body);
      const got = await marketingExpectedForPost(r.ports.store, C,
        { platform: "instagram", kind: "short-video" });
      expect(got).toEqual({ low: 80, high: 200, basis: "the targets" });
      // a picture is the second row: it states none
      expect(await marketingExpectedForPost(r.ports.store, C,
        { platform: "instagram", kind: "image" })).toBeUndefined();
      expect(await marketingExpectedForPost(r.ports.store, C,
        { platform: "tiktok", kind: "short-video" })).toBeUndefined();
    });
});
