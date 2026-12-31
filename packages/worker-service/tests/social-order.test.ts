// The social content order (LEDGER 4re, 4rp, 4rr, 4rs, 4ry): pay
// first, the first set at once after payment, both languages, the
// senior seat before the client, one reminder, silence approves, one
// free change, delivery. Each rule has a planted fault that must fail.
import { alarmStore } from "./social-alarm-store";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { socialOrderJobs } from "../src/social-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";
import { plainProblems, queuedMessages } from "../src/client-messages";
import { socialLine, socialLineIds } from "../src/social-order-lines";
import { marketingClientArabicShown, marketingClientLineHeld }
  from "@payroll/contract";
import type { JobPorts } from "../src/types";
import type {
  ClientAct, SocialFacts, SocialOrderPorts, SocialPiece,
} from "../src/social-order-types";

const T0 = Date.parse("2026-12-21T08:00:00Z");
const HOUR = 3_600_000;
const AR = /[\u0600-\u06FF]/;
const piece = (id: string, o: Partial<SocialPiece> = {}): SocialPiece => ({
  id, kind: "post", platform: "instagram", day: "2026-12-23",
  caption: { en: `Fresh bread ${id}`, ar: `خبز طازج ${id}` },
  files: [`${id}.png`], standIn: false, ...o });

function stub(o: { facts?: Partial<SocialFacts>; count?: number;
  senior?: (p: SocialPiece) => string[]; deliverFails?: number } = {}) {
  const facts: SocialFacts = { briefConfirmed: true, paid: true,
    regulated: false, count: o.count ?? 3, business: "Kestrel Bakery",
    ...o.facts };
  // the pieces here are posts: the order bought says so (5dj)
  if (facts.count !== undefined) {
    facts.perPeriod ??= { static: facts.count };
  }
  const calls = { make: 0, senior: 0, repair: 0, revise: 0, deliver: 0 };
  const acts: ClientAct[] = [];
  let fails = o.deliverFails ?? 0;
  const ports: SocialOrderPorts = {
    orders: async () => ["o1"], facts: async () => facts,
    makeSet: async (_c, _o, n) => { calls.make++; return { ok: true,
      pieces: Array.from({ length: n }, (_x, i) => piece(`p${i + 1}`)) }; },
    senior: async (_c, _o, p) => { calls.senior++;
      const why = (o.senior ?? (() => []))(p);
      return why.length ? { ok: false, reasons: why } : { ok: true }; },
    repair: async (_c, _o, p) => { calls.repair++;
      return { ...p, caption: { ...p.caption, ar: `خبز ${p.id}` } }; },
    revise: async (_c, _o, p, req) => { calls.revise++;
      return { ...p, caption: { ...p.caption,
        en: `${p.caption.en} (${req})` } }; },
    acts: async () => acts.splice(0), settle: async () => {},
    deliver: async () => { calls.deliver++;
      return fails-- > 0 ? { ok: false, message: "disk full" }
        : { ok: true, ref: "zips/c/x.zip", sha256: "a".repeat(64) }; } };
  return { ports, facts, calls, acts };
}

function rig(s: ReturnType<typeof stub>) {
  let t = T0;
  const rec = sending(memoryRecords());
  const e = { records: rec, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { socialOrders: s.ports } as JobPorts,
    host: { run: {}, ports: {
      notify: { put: async () => ({ ok: true }) },
      store: alarmStore({
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) }) } } } as never;
  const row = JOBS.find((j) => j.id === "social-order")!;
  return { rec, e,
    tick: () => socialOrderJobs(e, row, "demo-bakery",
      new Date(t).toISOString(), "Asia/Dubai"),
    hours: (h: number) => { t += h * HOUR; },
    msgs: () => queuedMessages(rec, "demo-bakery"),
    state: () => rec.get<{ pieces: { id: string; status: string;
      approvedBy?: string }[]; done?: boolean }>("social-order",
      "demo-bakery/o1") };
}
const keys = (r: ReturnType<typeof rig>) =>
  r.msgs().then((m) => m.map((x) => x.key.replace("social/o1/", "")));
const act = (s: ReturnType<typeof stub>, a: Omit<ClientAct, "id" | "at">
  & { text?: string }) => s.acts.push({ id: `a${s.acts.length}`,
  at: "", ...a } as ClientAct);

describe("pay first (4re)", () => {
  it("makes nothing until the brief is confirmed and paid", async () => {
    const s = stub({ facts: { briefConfirmed: false, paid: false } });
    const r = rig(s);
    await r.tick();
    expect(await keys(r)).toEqual(["intake"]);
    s.facts.briefConfirmed = true;
    await r.tick(); await r.tick();
    expect(await keys(r)).toEqual(["intake", "payment"]);
    expect(s.calls).toMatchObject({ make: 0, senior: 0, deliver: 0 });
  });
  it("planted: a paid flag that is false never reaches the maker",
    async () => {
      const s = stub({ facts: { paid: false } });
      const r = rig(s);
      for (let i = 0; i < 5; i++) { await r.tick(); r.hours(30); }
      expect(s.calls.make).toBe(0);
      expect((await r.state())?.pieces ?? []).toEqual([]);
    });
});

describe("the first set (4rp, 4rr, 4rs)", () => {
  it("is made and previewed in the tick payment is seen, both languages",
    async () => {
      const s = stub();
      const r = rig(s);
      await r.tick();
      expect(s.calls.make).toBe(1);
      const m = await r.msgs();
      const previews = m.filter((x) => x.kind === "preview");
      // the month is shown whole: one preview email, one link (4wm)
      expect(previews).toHaveLength(1);
      expect(previews[0]!.link).toBe("/client/month/o1");
      for (const x of m) {
        expect(x.en).toMatch(/[A-Za-z]/);
        // a line added after the gate is held in English (4wa, 4wm)
        if (!x.key.includes("month/")) expect(x.ar).toMatch(AR);
        expect(plainProblems(x.en + x.ar)).toEqual([]);
      }
      expect(previews.every((x) => x.link?.startsWith("/client/"))).toBe(true);
      expect(m.some((x) => x.en.includes("minutes"))).toBe(false);
    });
  it("does not make the set twice", async () => {
    const s = stub();
    const r = rig(s);
    await r.tick(); await r.tick(); r.hours(1); await r.tick();
    expect(s.calls.make).toBe(1);
    expect((await r.msgs()).filter((x) => x.kind === "preview"))
      .toHaveLength(1);
  });
  it("planted: a piece with no Arabic is returned, repaired, then held",
    async () => {
      const bad = (p: SocialPiece) => AR.test(p.caption.ar ?? "")
        ? [] : ["no Arabic caption"];
      const noAr = stub({ senior: bad });
      noAr.ports.makeSet = async () => ({ ok: true,
        pieces: [piece("p1", { caption: { en: "Hi", ar: "" } })] });
      const r = rig(noAr);
      await r.tick();
      expect(noAr.calls.repair).toBe(1);
      expect((await r.msgs()).filter((x) => x.kind === "preview"))
        .toHaveLength(1);
      const stuck = stub({ senior: () => ["off brand"] });
      const r2 = rig(stuck);
      await r2.tick();
      expect(stuck.calls.repair).toBe(6);
      expect((await r2.msgs()).filter((x) => x.kind === "preview"))
        .toEqual([]);
      expect((await r2.state())!.pieces.map((p) => p.status))
        .toEqual(["held", "held", "held"]);
    });
});

describe("a post the seat had fixed on the way", () => {
  it("is shown as the seat passed it, with no second repair", async () => {
    const s = stub({ count: 1 });
    s.ports.senior = async (_c, _o, p) => { s.calls.senior++;
      return { ok: true, piece: { ...p, caption: { en: "Fixed",
        ar: "مصحح" } } }; };
    const r = rig(s);
    await r.tick();
    expect(s.calls.repair).toBe(0);
    expect(s.calls.senior).toBe(1);
    const m = (await r.msgs()).filter((x) => x.kind === "preview");
    expect(m).toHaveLength(1);
    const st = await r.rec.get<{ pieces: { caption: { en: string } }[] }>(
      "social-order", "demo-bakery/o1");
    expect(st!.pieces[0]!.caption.en).toBe("Fixed");
  });
});

describe("reminder and silence (4ry)", () => {
  it("one reminder at 24 h, silence approves after 48 h, not at 48",
    async () => {
      const r = rig(stub());
      await r.tick();
      r.hours(23); await r.tick();
      expect((await keys(r)).filter((k) => k.includes("reminder")))
        .toEqual([]);
      r.hours(1); await r.tick(); await r.tick();
      expect((await keys(r)).filter((k) => k.includes("reminder")))
        .toEqual(["month/reminder"]);
      r.hours(24); await r.tick();
      expect((await r.state())!.pieces.map((p) => p.status))
        .toEqual(["waiting", "waiting", "waiting"]);
      r.hours(1); await r.tick();
      const st = await r.state();
      expect(st!.pieces.map((p) => p.approvedBy))
        .toEqual(["silence", "silence", "silence"]);
    });
  it("planted: silence never approves a regulated client's piece",
    async () => {
      const r = rig(stub({ facts: { regulated: true } }));
      await r.tick(); r.hours(100); await r.tick();
      expect((await r.state())!.pieces.every((p) =>
        p.status === "waiting")).toBe(true);
    });
});

describe("one free round of changes (5ba)", () => {
  it("a change that fails our own review is never shown", async () => {
    let strict = false;
    const s = stub({ senior: (p) => (strict && p.id === "p1"
      ? ["the change broke the headline"] : []) });
    const r = rig(s);
    await r.tick();
    const seen = s.calls.senior;
    strict = true;
    act(s, { kind: "comment", piece: "p1", text: "change the colour" });
    await r.tick();
    expect(s.calls.senior).toBeGreaterThan(seen);
    expect((await keys(r)).some((k) => k.startsWith("p1/revised")))
      .toBe(false);
    expect((await r.state())!.pieces[0]!.status).toBe("revising");
  });

  it("is made once, previewed again; a second is declined politely",
    async () => {
      const s = stub();
      const r = rig(s);
      await r.tick();
      act(s, { kind: "comment", piece: "p1", text: "change the colour" });
      await r.tick();
      expect(s.calls.revise).toBe(1);
      const ks = await keys(r);
      expect(ks).toContain("p1/revising");
      expect(ks.some((k) => k.startsWith("p1/revised"))).toBe(true);
      act(s, { kind: "comment", piece: "p1", text: "and the font" });
      await r.tick();
      expect(s.calls.revise).toBe(1);
      const used = (await r.msgs()).find((x) =>
        x.key.endsWith("p1/revision-used"))!;
      expect(used.en).toMatch(/new post/);
      // English stands in while the group's Arabic is unapproved (4me);
      // the approved case is in social-order-arabic.test.ts
      if (marketingClientArabicShown("social")
        && !marketingClientLineHeld("social.lines.revision-used")) {
        expect(used.ar).toMatch(AR);
      }
      else expect(used.ar).toBe(used.en);
    });
});

describe("delivery", () => {
  it("delivers once when every piece is approved, then is done",
    async () => {
      const s = stub();
      const r = rig(s);
      await r.tick();
      for (const id of ["p1", "p2"]) act(s, { kind: "approve", piece: id });
      await r.tick();
      expect(s.calls.deliver).toBe(0);
      act(s, { kind: "approve", piece: "p3" });
      await r.tick(); await r.tick();
      expect(s.calls.deliver).toBe(1);
      expect((await r.state())!.done).toBe(true);
      const ks = await keys(r);
      expect(ks).toContain("delivery");
      expect(ks).toContain("done");
    });
  it("planted: a failed delivery is tried again, never marked done",
    async () => {
      const s = stub({ deliverFails: 1 });
      const r = rig(s);
      await r.tick(); r.hours(25); await r.tick();
      r.hours(24); await r.tick();
      expect((await r.state())!.done).toBeUndefined();
      r.hours(24); await r.tick();
      expect(s.calls.deliver).toBe(2);
      expect((await r.state())!.done).toBe(true);
    });
  it("a closed order is left alone", async () => {
    const s = stub();
    const r = rig(s);
    await r.rec.put("social-order", "demo-bakery/o1", { step: "payment",
      since: "x", closed: true, pieces: [] });
    await r.tick();
    expect(s.calls.make).toBe(0);
  });
});

describe("no message promises a person of ours (4qp)", () => {
  it("is true of every line", () => {
    const person = new RegExp("team member|someone|a person|our staff|"
      + "human|operator|manager|will call|get back to you", "i");
    for (const id of socialLineIds()) {
      const w = socialLine(id, { count: 3, day: "d", platform: "p",
        hours: 48, left: 24, by: "b", first: "f", to: "t", time: "9",
        made: 1, total: 3, why: "w", list: "l", pick: 1, idea: "i",
        answer: "a", wish: "w", old: "o", fact: "f" });
      expect(w.en).not.toMatch(person);
      const shown = marketingClientArabicShown("social")
        && !marketingClientLineHeld(`social.lines.${id}`);
      if (shown) expect(w.ar).toMatch(AR);
      else expect(w.ar).toBe(w.en);
    }
  });
});

describe("the reply to a comment is sent as written (4zh)", () => {
  it("is the same words in both, and refused when there are none", () => {
    expect(socialLine("answer", { answer: "We open at 9." }))
      .toEqual({ en: "We open at 9.", ar: "We open at 9." });
    expect(() => socialLine("answer")).toThrow(/no answer/);
  });
});
