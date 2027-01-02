import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_LIFECYCLE, MARKETING_PIECE_DOCUMENTS, MARKETING_PIECE_KINDS,
  MARKETING_PIECE_STARTS_WHEN,
} from "@payroll/contract";
import { MarketingContentCalendarBody }
  from "../../../contract/src/marketing-art-content-calendar";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { FULL_SCOPE } from "./walkthrough-kit";
import {
  marketingPlanSlots, marketingPlanTriggers, marketingSlotKindOf,
} from "../../src/marketing/plan-triggers";
import {
  MARKETING_PIECE_DECLARES, MARKETING_PIECE_LANGUAGES,
  MARKETING_PIECE_TYPE_DECLARES,
} from "@payroll/contract";

const kindOf = (type: string) => (Object.entries(MARKETING_PIECE_KINDS)
  .find(([, ts]) => (ts as readonly string[]).includes(type)) as
  [keyof typeof MARKETING_PIECE_DOCUMENTS, unknown])[0];
const declared = (s: { type: string; language: string }) => [...new Set([
  ...MARKETING_PIECE_DECLARES[kindOf(s.type)],
  ...(MARKETING_PIECE_TYPE_DECLARES as Record<string,
    readonly string[] | undefined>)[s.type] ?? [],
  ...MARKETING_PIECE_LANGUAGES[s.language as "ar"]])].sort();

const TYPES = MarketingContentCalendarBody.shape.postContent.element.shape
  .contentType.options as readonly string[];
const slot = (n: number, type: string, language: string) => ({
  id: `rim_202612_${String(n).padStart(3, "0")}`, type, language });
type Slot = ReturnType<typeof slot>;

const calendar = (slots: readonly Slot[], over: object = {}) => ({
  artifact: "content-calendar", version: 1, status: "released",
  period: "2026-12-01-31d", ...over,
  body: { postSlots: slots.map((s) => ({ id: s.id })),
    postContent: slots.map((s) => ({ id: s.id, contentType: s.type })),
    postMessage: slots.map((s) => ({ id: s.id, language: s.language })) } });

const docsOf = (t: ReturnType<typeof marketingPlanTriggers>, key: string) =>
  t.filter((x) => x.key === key).map((x) => x.artifact).sort();

describe("the data names the documents of a slot, by its kind", () => {
  it("covers every content type of the calendar exactly once", () => {
    const listed = Object.values(MARKETING_PIECE_KINDS).flat();
    expect([...listed].sort()).toEqual([...TYPES].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });
  it("makes the documents of a kind rows of a keyed cadence", () => {
    for (const [kind, ids] of Object.entries(MARKETING_PIECE_DOCUMENTS)) {
      const rows = Object.entries(MARKETING_LIFECYCLE).filter(([, r]) =>
        r.cadence === "per-campaign").map(([id]) => id);
      expect(ids.every((id) => rows.includes(id)), kind).toBe(true);
    }
  });
  it("gives a video slot its ten documents in order of work", () => {
    expect(MARKETING_PIECE_DOCUMENTS.video).toEqual(["creative-brief",
      "copy-deliverable", "video-brief", "production-plan",
      "generation-plan", "rough-cut", "grade-pass", "sound-pass",
      "composite-pass", "video-deliverable"]);
    expect(MARKETING_PIECE_DOCUMENTS.picture).toEqual(["creative-brief",
      "copy-deliverable", "production-plan", "generation-plan",
      "design-deliverable"]);
  });
  it("starts a document only where its condition holds, when it says so",
    () => {
      expect(MARKETING_PIECE_STARTS_WHEN).toEqual({
        "composite-pass": ["piece-needs-compositing"],
        "generation-plan": ["piece-is-generated"],
        "production-plan": ["piece-is-generated", "piece-is-still",
          "piece-is-video"] });
    });
  it("puts every document after what it needs of its own kind", () => {
    for (const ids of Object.values(MARKETING_PIECE_DOCUMENTS)) {
      ids.forEach((id, i) => {
        const row = MARKETING_LIFECYCLE[id as keyof typeof
          MARKETING_LIFECYCLE] as unknown as { needs: { artifact: string }[] };
        for (const n of row.needs) {
          const j = (ids as readonly string[]).indexOf(n.artifact);
          if (j >= 0) expect(j, `${id} after ${n.artifact}`).toBeLessThan(i);
        }
      });
    }
  });
});

describe("a released calendar starts what each slot's content needs", () => {
  const t = marketingPlanTriggers([calendar([
    slot(1, "reel", "both"), slot(2, "static", "en"),
    slot(3, "short", "ar"), slot(4, "text", "ar")])]);
  it("starts the video documents of a video slot", () => {
    expect(docsOf(t, "rim-202612-001")).toEqual([
      ...MARKETING_PIECE_DOCUMENTS.video].sort());
    expect(docsOf(t, "rim-202612-003")).toEqual([
      ...MARKETING_PIECE_DOCUMENTS.video].sort());
  });
  it("keeps the documents of a slot that is not a video", () => {
    expect(docsOf(t, "rim-202612-002")).toEqual([
      ...MARKETING_PIECE_DOCUMENTS.picture].sort());
    expect(docsOf(t, "rim-202612-004")).toEqual([
      ...MARKETING_PIECE_DOCUMENTS.picture].sort());
  });
  it("starts no video document for a slot that is not a video", () => {
    for (const k of ["rim-202612-002", "rim-202612-004"]) {
      for (const a of ["video-brief", "rough-cut", "grade-pass",
        "sound-pass", "composite-pass", "video-deliverable"]) {
        expect(docsOf(t, k)).not.toContain(a);
      }
    }
  });
  it("carries what the slot says of its piece", () => {
    const of = (k: string) => t.find((x) => x.key === k)?.conditions;
    expect(of("rim-202612-001")).toEqual(["asset-carries-copy",
      "piece-carries-arabic", "piece-is-video"]);
    expect(of("rim-202612-002")).toEqual(["asset-carries-copy",
      "piece-is-still"]);
    expect(of("rim-202612-003")).toEqual(["asset-carries-copy",
      "piece-carries-arabic", "piece-is-video"]);
    expect(of("rim-202612-004")).toEqual(["asset-carries-copy",
      "piece-carries-arabic"]);
  });
});

describe("a slot that does not read starts nothing", () => {
  const body = (over: Record<string, unknown>) => ({ artifact:
    "content-calendar", version: 1, status: "released",
      period: "2026-12-01-31d",
  body: { ...calendar([slot(1, "static", "en")]).body, ...over } });
  const one = (over: Record<string, unknown>) =>
    marketingPlanSlots([body(over)]);
  const id = "rim_202612_001";
  const stops = (over: Record<string, unknown>, why: RegExp) => {
    const r = one(over);
    expect(r.triggers).toEqual([]);
    expect(r.blocked.map((b) => b.key)).toEqual(["rim-202612-001"]);
    expect(r.blocked[0]?.why).toMatch(why);
  };
  it("has no content row", () => {
    stops({ postContent: [] }, /no content row/);
  });
  it("has no message row", () => {
    stops({ postMessage: [] }, /no message row/);
  });
  it("names a content type or a language the data does not know", () => {
    for (const t of ["REEL", "reels", "", 5, null]) {
      stops({ postContent: [{ id, contentType: t }] }, /content type/);
    }
    for (const l of ["AR", "arabic", "", 5, null]) {
      stops({ postMessage: [{ id, language: l }] }, /language/);
    }
  });
  it("has rows with no value", () => {
    stops({ postContent: [{ id }] }, /content type/);
    stops({ postMessage: [{ id }] }, /language/);
  });
  it("is a video when any of its rows is, and Arabic when any row is", () => {
    const r = one({ postContent: [{ id, contentType: "static" },
      { id, contentType: "reel" }], postMessage: [{ id, language: "en" },
      { id, language: "ar" }] });
    expect(docsOf(r.triggers, "rim-202612-001"))
      .toEqual([...MARKETING_PIECE_DOCUMENTS.video].sort());
    expect(r.triggers[0]?.conditions).toEqual(["asset-carries-copy",
      "piece-carries-arabic", "piece-is-video"]);
    expect(r.blocked).toEqual([]);
  });
  it("is blocked, not lightened, by one unknown row among good ones", () => {
    stops({ postContent: [{ id, contentType: "reel" },
      { id, contentType: "REEL" }] }, /content type/);
  });
  it("has an id whose month is not the calendar's, or one in two slots",
    () => {
      const r = marketingPlanSlots([{ ...body({}), period: "2027-01-01-31d" }]);
      expect(r.triggers).toEqual([]);
      expect(r.blocked[0]?.why).toMatch(/month/);
      const twice = one({ postSlots: [{ id }, { id }] });
      expect(twice.triggers).toEqual([]);
      expect(twice.blocked[0]?.why).toMatch(/same key/);
    });
  it("holds the slot in a newer version, not only the older one", () => {
    const bad = { ...body({ postContent: [] }), version: 2 };
    const r = marketingPlanSlots([body({}), bad]);
    expect(r.triggers).toEqual([]);
  });
  it("does not hold a slot beside it that reads", () => {
    const b = calendar([slot(1, "reel", "en"), slot(2, "static", "en")])
      .body;
    const r = one({ ...b, postContent: [{ id: "rim_202612_001",
      contentType: "REEL" }, ...b.postContent.slice(1)] });
    expect(r.blocked.map((x) => x.key)).toEqual(["rim-202612-001"]);
    expect(docsOf(r.triggers, "rim-202612-002")).toEqual(
      [...MARKETING_PIECE_DOCUMENTS.picture].sort());
  });
});

describe("for any calendar", () => {
  const anySlot = fc.record({ type: fc.constantFrom(...TYPES),
    // the choices these properties are written for
    language: fc.constantFrom("en", "ar", "both") });
  const anyCalendar = fc.array(anySlot, { minLength: 1, maxLength: 12 })
    .map((xs) => xs.map((x, i) => slot(i + 1, x.type, x.language)));
  const runs = { numRuns: 100 };
  it("starts the documents of the slot's kind, no more and no less", () => {
    fc.assert(fc.property(anyCalendar, (slots) => {
      const t = marketingPlanTriggers([calendar(slots)]);
      for (const s of slots) {
        const key = s.id.replace(/_/g, "-");
        expect(docsOf(t, key)).toEqual([...MARKETING_PIECE_DOCUMENTS[
          kindOf(s.type)]].sort());
        const isVideo = (MARKETING_PIECE_KINDS.video as readonly string[])
          .includes(s.type);
        expect(docsOf(t, key).includes("video-deliverable")).toBe(isVideo);
        expect(docsOf(t, key).includes("design-deliverable"))
          .toBe(!isVideo);
      }
    }), runs);
  });
  it("says a piece is a video and carries Arabic only when it does", () => {
    fc.assert(fc.property(anyCalendar, (slots) => {
      const t = marketingPlanTriggers([calendar(slots)]);
      for (const s of slots) {
        const c = t.find((x) => x.key === s.id.replace(/_/g, "-"))
          ?.conditions ?? [];
        expect(c.includes("piece-is-video")).toBe((MARKETING_PIECE_KINDS
          .video as readonly string[]).includes(s.type));
        expect(c.includes("piece-carries-arabic"))
          .toBe(s.language !== "en");
        expect(c).toEqual(declared(s));
      }
    }), runs);
  });
  it("is the same in any order of the documents", () => {
    fc.assert(fc.property(anyCalendar, (slots) => {
      const a = calendar(slots);
      const b = calendar(slots, { version: 2 });
      expect(marketingPlanTriggers([a, b]))
        .toEqual(marketingPlanTriggers([b, a]));
    }), runs);
  });
  it("starts nothing from a calendar that is not released", () => {
    fc.assert(fc.property(anyCalendar, fc.constantFrom("draft",
      "signed-off", "superseded", "in-review"), (slots, status) => {
      expect(marketingPlanTriggers([calendar(slots, { status })]))
        .toEqual([]);
    }), runs);
  });
});

describe("a piece's documents share a key, the direction does not", () => {
  const have = (artifact: string, key?: string) => ({ artifact,
    version: 1, status: "signed-off" as const, clientApproved: true,
    period: "2026-12-01-31d", ...(key ? { key } : {}) });
  const ask = (artifact: string, docs: ReturnType<typeof have>[],
    key: string) => marketingCanStart(artifact as never, docs as never, {
    scope: FULL_SCOPE, period: "2026-12-01-31d", key,
    conditions: ["piece-is-video", "asset-carries-copy"] });
  const base = ["marketing-strategy", "content-pillars", "research-dossier",
    "brand-guidelines", "content-calendar"]
    .map((a) => have(a));
  it("meets a need on the direction by the direction of any key", () => {
    const docs = [...base, have("creative-brief", "a"),
      have("work-request", "r"), have("creative-direction", "campaign-1")];
    expect(ask("copy-deliverable", docs, "a").ok).toBe(true);
  });
  it("meets a need on a piece's document only by the same key", () => {
    const docs = [...base, have("work-request", "r"),
      have("creative-direction", "c"), have("creative-brief", "b"),
      have("copy-deliverable", "b")];
    const r = ask("video-brief", docs, "a");
    expect(r.ok).toBe(false);
    expect(r.missing.map((m) => m.artifact).sort())
      .toEqual(["copy-deliverable", "creative-brief"]);
    const same = [...docs, have("creative-brief", "a"),
      have("copy-deliverable", "a")];
    expect(ask("video-brief", same, "a").ok).toBe(true);
  });
  it("keeps the order of a video: each waits for the one before", () => {
    const made = (...ids: string[]) => [...base, have("work-request", "r"),
      have("creative-direction", "c"), ...ids.map((i) => have(i, "a"))];
    const chain = ["creative-brief", "copy-deliverable", "video-brief",
      "production-plan", "rough-cut"];
    chain.forEach((id, i) => {
      expect(ask(id, made(...chain.slice(0, i)), "a").ok, id).toBe(true);
      if (i > 0) expect(ask(id, made(...chain.slice(0, i - 1)), "a").ok,
        `${id} without ${chain[i - 1]}`).toBe(false);
    });
  });
  it("makes the final wait for the cut and for both passes", () => {
    const made = (...ids: string[]) => [...base, have("work-request", "r"),
      have("creative-direction", "c"), ...ids.map((i) => have(i, "a"))];
    const all = ["creative-brief", "copy-deliverable", "video-brief",
      "production-plan", "rough-cut", "grade-pass", "sound-pass"];
    expect(ask("video-deliverable", made(...all), "a").ok).toBe(true);
    for (const gone of ["production-plan", "rough-cut", "grade-pass",
      "sound-pass"]) {
      const r = ask("video-deliverable", made(...all.filter((x) =>
        x !== gone)), "a");
      expect(r.ok, gone).toBe(false);
      expect(r.missing.map((m) => m.artifact)).toContain(gone);
    }
  });
});

describe("a piece's design waits for its copy when the asset carries it",
  () => {
    const have = (artifact: string, status = "signed-off") => ({ artifact,
      version: 1, status, clientApproved: true, period: "2026-12-01-31d",
      key: "a" });
    const docs = [...["marketing-strategy", "content-pillars",
      "research-dossier", "brand-guidelines",
      "content-calendar", "creative-direction"]
      .map((a) => ({ ...have(a), key: undefined })),
    have("creative-brief", "draft")];
    const go = (conditions: string[]) => marketingCanStart(
      "design-deliverable", docs as never, { scope: FULL_SCOPE,
        period: "2026-12-01-31d", key: "a", conditions });
    it("waits for the copy draft when the slot says it has copy", () => {
      const r = go(["asset-carries-copy"]);
      expect(r.ok).toBe(false);
      expect(r.missing.map((m) => m.artifact)).toEqual(["copy-deliverable"]);
    });
    it("starts, as it did before, when nothing says so", () => {
      expect(go([]).ok).toBe(true);
    });
    it("is told so by every slot the calendar lists", () => {
      const t = marketingPlanTriggers([calendar(TYPES.map((t, i) =>
        slot(i + 1, t, "en")))]);
      for (const x of t.filter((x) => x.artifact === "design-deliverable")) {
        expect(x.conditions).toContain("asset-carries-copy");
      }
    });
  });

describe("a brief asked for by a client's request waits for the request",
  () => {
    const done = (artifact: string, status = "signed-off") => ({ artifact,
      version: 1, status, clientApproved: true, period: "2026-12-01-31d" });
    const base = ["marketing-strategy", "content-pillars",
      "research-dossier", "brand-guidelines"].map((a) => done(a));
    const run = (have: object[], from: object) => marketingNextSteps(
      have as never, { client: "c-1" as never, period: "2026-12-01-31d",
        today: "2026-12-05", level: 1, scope: FULL_SCOPE, major: false,
        conditions: [], triggers: [{ artifact: "creative-brief", key: "r1",
          period: "2026-12-01-31d", from }] }) as { ok: true; steps:
      { artifact: string }[]; blocked: { why: string }[] };
    const event = { event: "client-request" };
    it("waits for a request when the work is asked for by one", () => {
      const r = run(base, event);
      expect(r.steps.some((s) => s.artifact === "creative-brief"))
        .toBe(false);
      expect(r.blocked.some((b) => b.why.includes("work-request")))
        .toBe(true);
    });
    it("starts once the request exists", () => {
      const r = run([...base, { ...done("work-request", "draft"),
        key: "r1" }], event);
      expect(r.steps.some((s) => s.artifact === "creative-brief"))
        .toBe(true);
    });
    it("needs no request when a released calendar's slot asks", () => {
      const from = { document: { artifact: "content-calendar",
        version: 1 } };
      const r = run([...base, done("content-calendar", "released")], from);
      expect(r.steps.some((s) => s.artifact === "creative-brief"))
        .toBe(true);
    });
  });

describe("the kind of a slot, read from a calendar", () => {
  it("is video or picture by the slot's content type", () => {
    const b = calendar([slot(1, "reel", "en"), slot(2, "static", "en")])
      .body;
    expect(marketingSlotKindOf(b, "rim-202612-001")).toBe("video");
    expect(marketingSlotKindOf(b, "rim-202612-002")).toBe("picture");
    expect(marketingSlotKindOf(b, "rim-202612-009")).toBeNull();
    expect(marketingSlotKindOf(null, "x")).toBeNull();
  });
});

describe("a piece needs the creative direction of its period, signed",
  () => {
    const have = (artifact: string, status: string, key: string | undefined,
      period = "2026-12-01-31d") => ({ artifact, version: 1, status,
      clientApproved: true, period, ...(key ? { key } : {}) });
    const base = [...["marketing-strategy", "content-pillars",
      "research-dossier", "brand-guidelines", "content-calendar"]
      .map((a) => have(a, "signed-off", undefined)),
    have("creative-brief", "draft", "a")];
    const copy = (docs: object[]) => marketingCanStart(
      "copy-deliverable" as never, [...base, ...docs] as never, {
        scope: FULL_SCOPE, period: "2026-12-01-31d", key: "a",
          conditions: [] });
    it("starts on a signed direction of this period", () => {
      expect(copy([have("creative-direction", "signed-off", "x")]).ok)
        .toBe(true);
    });
    it("does not count a direction of an old period", () => {
      const r = copy([have("creative-direction", "signed-off", "x",
        "2026-11-01-31d")]);
      expect(r.ok).toBe(false);
      expect(r.missing.map((m) => m.artifact))
        .toEqual(["creative-direction"]);
    });
    it("holds for a direction that is only a draft", () => {
      expect(copy([have("creative-direction", "draft", undefined)]).ok)
        .toBe(false);
    });
    it("holds with no direction at all", () => {
      expect(copy([]).ok).toBe(false);
    });
  });

describe("a keyed judgement of a start", () => {
  const ids = ["creative-brief", "copy-deliverable", "video-brief",
    "production-plan", "video-deliverable", "design-deliverable"];
  const docArb = fc.record({ artifact: fc.constantFrom(...ids,
    "creative-direction", "content-calendar", "marketing-strategy"),
  version: fc.integer({ min: 1, max: 2 }),
  status: fc.constantFrom("draft", "signed-off", "released"),
  clientApproved: fc.constant(true), period: fc.constant("2026-12-01-31d"),
  key: fc.constantFrom("k1", "k2") });
  const haveArb = fc.uniqueArray(docArb, { maxLength: 14, selector: (d) =>
    `${d.artifact}/${d.version}/${d.key}` });
  const o = (key?: string) => ({ scope: FULL_SCOPE, period: "2026-12-01-31d",
    conditions: ["piece-is-video", "asset-carries-copy"],
    ...(key ? { key } : {}) });
  const ok = (a: string, have: object[], key?: string) => marketingCanStart(
    a as never, have as never, o(key)).ok;
  it("equals the unkeyed one when every document has the asked key", () => {
    fc.assert(fc.property(haveArb, fc.constantFrom(...ids), (have, a) => {
      const mine = have.filter((d) => d.key === "k1");
      expect(ok(a, mine, "k1")).toBe(ok(a, mine));
    }), { numRuns: 300 });
  });
  it("is never easier for a document of another key", () => {
    fc.assert(fc.property(haveArb, fc.constantFrom(...ids), (have, a) => {
      const others = have.filter((d) => d.key === "k2");
      if (ok(a, [...others], "k1")) expect(ok(a, [], "k1")).toBe(true);
    }), { numRuns: 300 });
  });
});

describe("the ruling that a calendar's slot is the request (LEDGER 4al)",
  () => {
    it("starts a slot's brief with no work request", () => {
      const t = marketingPlanTriggers([calendar([slot(1, "static",
        "en")])]);
      const from = t.find((x) => x.artifact === "creative-brief")?.from;
      expect(from).toEqual({ document: { artifact: "content-calendar",
        version: 1 } });
      const have = ["marketing-strategy", "content-pillars",
        "research-dossier", "brand-guidelines", "content-calendar"]
        .map((a) => ({ artifact: a,
        version: 1, status: a === "content-calendar" ? "released"
          : "signed-off", clientApproved: true, period: "2026-12-01-31d" }));
      const r = marketingNextSteps(have as never, { client: "c-1" as never,
        period: "2026-12-01-31d", today: "2026-12-05", level: 1,
        scope: FULL_SCOPE, major: false, conditions: [], triggers: t });
      expect(r.ok && r.steps.some((s) => s.artifact === "creative-brief"))
        .toBe(true);
    });
  });

describe("a client with no identity: the guidelines come first", () => {
  const done = (artifact: string, status = "signed-off") => ({ artifact,
    version: 1, status, clientApproved: true, period: "2026-12-01-31d" });
  const ground = ["marketing-strategy", "content-pillars",
    "research-dossier"].map((a) => done(a));
  const ask = (artifact: string, docs: object[]) => marketingCanStart(
    artifact as never, docs as never, { scope: FULL_SCOPE,
      period: "2026-12-01-31d", key: "a", conditions: [] });
  it("starts the guidelines from the strategy and the research", () => {
    expect(ask("brand-guidelines", ground).ok).toBe(true);
  });
  it.each(["creative-brief", "creative-direction", "copy-deliverable",
    "content-calendar"])("holds the %s for them", (a) => {
    const r = ask(a, [...ground, done("creative-brief", "draft"),
      done("creative-direction")]);
    expect(r.ok).toBe(false);
    expect(r.missing.map((m) => m.artifact)).toContain("brand-guidelines");
  });
  it("starts the brief once the guidelines are signed: no deadlock", () => {
    const r = ask("creative-brief", [...ground, done("brand-guidelines")]);
    expect(r.ok).toBe(true);
  });
});

describe("a slot says in the calendar how its piece is made", () => {
  const cal = (made: string) => ({ artifact: "content-calendar",
    version: 1, status: "released", period: "2026-12-01-31d",
    body: { postSlots: [{ id: "rim_202612_001" }],
      postContent: [{ id: "rim_202612_001", contentType: "static", made }],
      postMessage: [{ id: "rim_202612_001", language: "en" }] } });
  const of = (made: string) => marketingPlanTriggers([cal(made)])
    .find((x) => x.artifact === "production-plan")?.conditions;
  it("declares a generated piece, and no other", () => {
    expect(of("generated")).toEqual(["asset-carries-copy",
      "piece-is-generated", "piece-is-still"]);
    expect(of("studio")).toEqual(["asset-carries-copy", "piece-is-still"]);
  });
});

describe("a studio still has a plan, so its file can be exported", () => {
  const of = (type: string) => marketingPlanTriggers([calendar(
    [slot(1, type, "en")])]);
  const planned = (type: string) => {
    const t = of(type).find((x) => x.artifact === "design-deliverable");
    return (t?.conditions ?? []).includes("piece-is-still");
  };
  it.each(["carousel", "static", "story-set"])("declares a %s still",
    (type) => expect(planned(type)).toBe(true));
  it.each(["text", "live"])("declares no still of a %s slot",
    (type) => expect(planned(type)).toBe(false));
  it("declares no still of a video slot", () => {
    const all = of("reel");
    expect(all.length).toBeGreaterThan(0);
    for (const t of all) {
      expect(t.conditions).not.toContain("piece-is-still");
    }
  });
  it("starts the design only once the plan is signed", () => {
    const doc = (artifact: string) => ({ artifact, version: 1,
      status: "signed-off", clientApproved: true,
      period: "2026-12-01-31d", key: "rim-202612-001" });
    const ask = (...more: string[]) => marketingCanStart(
      "design-deliverable", ["creative-brief", "creative-direction",
        "brand-guidelines", ...more].map(doc) as never, { scope: FULL_SCOPE,
        period: "2026-12-01-31d", key: "rim-202612-001",
        conditions: ["piece-is-still"] });
    const held = ask();
    expect(held.ok).toBe(false);
    expect(held.ok ? [] : held.missing.map((m) => m.artifact))
      .toEqual(["production-plan"]);
    expect(ask("production-plan").ok).toBe(true);
  });
});
