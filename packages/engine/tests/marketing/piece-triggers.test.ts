import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_LIFECYCLE, MARKETING_PIECE_DOCUMENTS, MARKETING_PIECE_KINDS,
  MarketingLanguageChoice,
} from "@payroll/contract";
import { MarketingContentCalendarBody }
  from "../../../contract/src/marketing-art-content-calendar";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { FULL_SCOPE } from "./walkthrough-kit";
import {
  MARKETING_DEFAULT_PIECE_KIND, marketingPlanTriggers,
  marketingSlotConditions, marketingSlotDocuments, marketingSlotKindOf,
} from "../../src/marketing/plan-triggers";

const TYPES = MarketingContentCalendarBody.shape.postContent.element.shape
  .contentType.options as readonly string[];
const slot = (n: number, type: string, language: string) => ({
  id: `rim_202612_${String(n).padStart(3, "0")}`, type, language });
type Slot = ReturnType<typeof slot>;

const calendar = (slots: readonly Slot[], over: object = {}) => ({
  artifact: "content-calendar", version: 1, status: "released",
  period: "2026-12", ...over,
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
    expect(MARKETING_DEFAULT_PIECE_KIND in MARKETING_PIECE_DOCUMENTS)
      .toBe(true);
  });
  it("gives a video slot its five documents in order of work", () => {
    expect(MARKETING_PIECE_DOCUMENTS.video).toEqual(["creative-brief",
      "copy-deliverable", "video-brief", "production-plan",
      "video-deliverable"]);
    expect(MARKETING_PIECE_DOCUMENTS.picture).toEqual(["creative-brief",
      "copy-deliverable", "design-deliverable"]);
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
  it("keeps the three documents of a slot that is not a video", () => {
    expect(docsOf(t, "rim-202612-002")).toEqual([
      ...MARKETING_PIECE_DOCUMENTS.picture].sort());
    expect(docsOf(t, "rim-202612-004")).toEqual([
      ...MARKETING_PIECE_DOCUMENTS.picture].sort());
  });
  it("starts no video document for a slot that is not a video", () => {
    for (const k of ["rim-202612-002", "rim-202612-004"]) {
      for (const a of ["video-brief", "production-plan",
        "video-deliverable"]) expect(docsOf(t, k)).not.toContain(a);
    }
  });
  it("carries what the slot says of its piece", () => {
    const of = (k: string) => t.find((x) => x.key === k)?.conditions;
    expect(of("rim-202612-001")).toEqual(["asset-carries-copy",
      "piece-carries-arabic", "piece-is-video"]);
    expect(of("rim-202612-002")).toEqual(["asset-carries-copy"]);
    expect(of("rim-202612-003")).toEqual(["asset-carries-copy",
      "piece-carries-arabic", "piece-is-video"]);
    expect(of("rim-202612-004")).toEqual(["asset-carries-copy",
      "piece-carries-arabic"]);
  });
  it("takes a slot with no readable content as a picture, as before",
    () => {
      const bare = marketingPlanTriggers([{ artifact: "content-calendar",
        version: 1, status: "released", period: "2026-12",
        body: { postSlots: [{ id: "rim_202612_009" }] } }]);
      expect(docsOf(bare, "rim-202612-009")).toEqual([
        ...MARKETING_PIECE_DOCUMENTS.picture].sort());
      expect(bare.every((x) => !x.conditions?.includes("piece-is-video")))
        .toBe(true);
    });
});

describe("for any calendar", () => {
  const anySlot = fc.record({ type: fc.constantFrom(...TYPES),
    language: fc.constantFrom(...MarketingLanguageChoice.options) });
  const anyCalendar = fc.array(anySlot, { minLength: 1, maxLength: 12 })
    .map((xs) => xs.map((x, i) => slot(i + 1, x.type, x.language)));
  const runs = { numRuns: 100 };
  it("starts the documents of the slot's kind, no more and no less", () => {
    fc.assert(fc.property(anyCalendar, (slots) => {
      const t = marketingPlanTriggers([calendar(slots)]);
      for (const s of slots) {
        const key = s.id.replace(/_/g, "-");
        expect(docsOf(t, key)).toEqual([...marketingSlotDocuments(s.type)]
          .sort());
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
        expect(c).toEqual(marketingSlotConditions(s));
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
    period: "2026-12", ...(key ? { key } : {}) });
  const ask = (artifact: string, docs: ReturnType<typeof have>[],
    key: string) => marketingCanStart(artifact as never, docs as never, {
    scope: FULL_SCOPE, period: "2026-12", key,
    conditions: ["piece-is-video", "asset-carries-copy"] });
  const base = ["marketing-strategy", "content-pillars", "research-dossier",
    "brand-guidelines", "content-calendar"].map((a) => have(a));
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
      "production-plan", "video-deliverable"];
    chain.forEach((id, i) => {
      expect(ask(id, made(...chain.slice(0, i)), "a").ok, id).toBe(true);
      if (i > 0) expect(ask(id, made(...chain.slice(0, i - 1)), "a").ok,
        `${id} without ${chain[i - 1]}`).toBe(false);
    });
  });
});

describe("a piece's design waits for its copy when the asset carries it",
  () => {
    const have = (artifact: string, status = "signed-off") => ({ artifact,
      version: 1, status, clientApproved: true, period: "2026-12",
      key: "a" });
    const docs = [...["marketing-strategy", "content-pillars",
      "research-dossier", "brand-guidelines", "content-calendar",
      "creative-direction"].map((a) => ({ ...have(a), key: undefined })),
    have("creative-brief", "draft")];
    const go = (conditions: string[]) => marketingCanStart(
      "design-deliverable", docs as never, { scope: FULL_SCOPE,
        period: "2026-12", key: "a", conditions });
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
      version: 1, status, clientApproved: true, period: "2026-12" });
    const base = ["marketing-strategy", "content-pillars",
      "research-dossier"].map((a) => done(a));
    const run = (have: object[], from: object) => marketingNextSteps(
      have as never, { client: "c-1" as never, period: "2026-12",
        today: "2026-12-05", level: 1, scope: FULL_SCOPE, major: false,
        conditions: [], triggers: [{ artifact: "creative-brief", key: "r1",
          period: "2026-12", from }] }) as { ok: true; steps:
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
