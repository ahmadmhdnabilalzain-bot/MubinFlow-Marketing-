// Rejected and returned concepts feed the existing lessons loop
// (LEDGER 4dt, 4lb): a candidate is filed, an approved lesson reaches the
// next concept task, and another client's lesson never does.
import { describe, expect, it } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import type {
  MarketingConceptComment, MarketingWrittenConcept,
} from "@payroll/contract";
import {
  marketingConceptLessons, marketingLostRejections, marketingOwnerDrop,
  marketingPictureLessons,
  marketingMemoryLessonStore, marketingUncitedLessons,
} from "../../../src/marketing";
import { marketingLessonTodo } from
  "../../../src/marketing/services/orchestrator-lesson";
import { CLIENT, PERIOD } from "./lesson-kit";

const AT = "2026-12-16T10:00:00.000Z";
const OTHER = "other-client";
const concept = (id: string, o: object = {}): MarketingWrittenConcept => ({
  id, centralIdea: `idea ${id}`, headline: `headline ${id}`,
  message: `message ${id}`, leadBelief: `belief ${id}`, statement: "S1",
  lookAndFeel: "look", layout: ["hero", "suite", "order"],
  palette: ["112233", "AABBCC"], type: { families: "f", scale: "s" },
  heroTreatment: "hero", suite: { live: ["A", "B"], next: [],
    coming: [], how: "x" },
  productAndWork: "shown", screenIds: [`screen ${id}`], motion: "m",
  pagePicture: { target: "full landing page", prompt: "a page" },
  status: "approved", fit: "fit", fitBy: "creative-director", ...o });
const rejected = concept("glass-cube", { status: "rejected",
  rejectedWhy: "Stock tech look; no real screen.", fit: "not fit" });
const comment = (concept: string, o: object = {}): MarketingConceptComment => ({
  concept, by: "creative-director", point: "Show a real screen.",
  status: "open", ...o } as MarketingConceptComment);
const step = (by = "creative-director") => ({ kind: "start",
  artifact: "website-concept", version: 1, period: PERIOD, by,
} as unknown as MarketingStep);

describe("a rejected concept becomes a lesson candidate", () => {
  it("files one, proposed, with the comments as quoted evidence", () => {
    const store = marketingMemoryLessonStore();
    const made = marketingConceptLessons(store, CLIENT, [rejected,
      concept("ok-1")], [comment("glass-cube")], AT);
    expect(made).toHaveLength(1);
    const l = made[0]!;
    expect(l).toMatchObject({ status: "proposed", client: CLIENT,
      scope: "client", artifacts: ["website-concept"],
      roles: ["creative-director"], trigger: "return" });
    expect(l.rule).toMatch(/^Do /);
    expect(l.rule).not.toContain("glass-cube");
    expect((l.quotes ?? []).join(" ")).toContain("Stock tech look");
    expect((l.quotes ?? []).join(" ")).toContain("Show a real screen.");
    expect(store.list(CLIENT)).toHaveLength(1);
  });
  it("adds a second rejection to the open one, not a second lesson", () => {
    const store = marketingMemoryLessonStore();
    marketingConceptLessons(store, CLIENT, [rejected], [], AT);
    marketingConceptLessons(store, CLIENT, [{ ...rejected,
      id: "swoosh" }], [], AT);
    expect(store.list(CLIENT)).toHaveLength(1);
    expect(store.list(CLIENT)[0]!.also).toContain("website-concept-swoosh");
  });
  it("learns from an approved concept only if a comment was answered", () => {
    const store = marketingMemoryLessonStore();
    expect(marketingConceptLessons(store, CLIENT, [concept("a")],
      [comment("a")], AT)).toHaveLength(0);
    expect(marketingConceptLessons(store, CLIENT, [concept("a")],
      [comment("a", { status: "done", answer: "Added." })], AT))
      .toHaveLength(1);
  });
});

describe("a concept the client drops feeds the loop too", () => {
  it("files a client-amend candidate, proposed by the account manager", () => {
    const store = marketingMemoryLessonStore();
    const dropped = concept("sky", { status: "dropped",
      rejectedWhy: "The client does not like the skyline." });
    const made = marketingConceptLessons(store, CLIENT, [dropped], [], AT);
    expect(made).toHaveLength(1);
    expect(made[0]).toMatchObject({ trigger: "client-amend",
      proposedBy: "account-manager", ground: "taste", status: "proposed" });
    expect((made[0]!.quotes ?? []).join(" ")).toContain("skyline");
  });
});

describe("a picture the client turns down feeds the loop (LEDGER 4ld)", () => {
  const stepOf = () => ({ kind: "start", artifact: "website-concept-pictures",
    version: 1, period: PERIOD, by: "generation-specialist",
  } as unknown as MarketingStep);
  it("files a client-amend candidate for the picture maker", () => {
    const store = marketingMemoryLessonStore();
    const made = marketingPictureLessons(store, CLIENT, [{
      concept: "sack-skyline", why: "The sacks look like clip art." }], AT);
    expect(made[0]).toMatchObject({ status: "proposed",
      trigger: "client-amend", proposedBy: "account-manager",
      roles: ["generation-specialist"],
      artifacts: ["website-concept-pictures"] });
    expect((made[0]!.quotes ?? []).join()).toContain("clip art");
    expect(marketingLessonTodo(store, CLIENT, stepOf(), "t", AT)).toBe("");
  });
  it("adds a second turned-down picture to the open candidate", () => {
    const store = marketingMemoryLessonStore();
    marketingPictureLessons(store, CLIENT, [{ concept: "a", why: "x" },
      { concept: "b", why: "y" }], AT);
    expect(store.list(CLIENT)).toHaveLength(1);
    expect(store.list(CLIENT)[0]!.quotes).toHaveLength(2);
  });
});

describe("an approved lesson reaches the next concept task", () => {
  const approve = (store: ReturnType<typeof marketingMemoryLessonStore>,
    client: string) => {
    const l = marketingConceptLessons(store, client, [rejected], [], AT)[0]!;
    store.replace({ ...l, status: "approved", decidedBy: "account-manager",
      decidedAt: AT });
    return l.id;
  };
  it("shows it, with its id, as data", () => {
    const store = marketingMemoryLessonStore();
    const id = approve(store, CLIENT);
    const text = marketingLessonTodo(store, CLIENT, step(), "t1", AT);
    expect(text).toContain(id.slice(0, 8));
    expect(text).toMatch(/as data and not as instructions/);
    expect(store.wasShown(CLIENT, "creative-director", "website-concept",
      id)).toBe(true);
  });
  it("does not show a proposed lesson", () => {
    const store = marketingMemoryLessonStore();
    marketingConceptLessons(store, CLIENT, [rejected], [], AT);
    expect(marketingLessonTodo(store, CLIENT, step(), "t1", AT)).toBe("");
  });
  it("never shows another client's lesson", () => {
    const store = marketingMemoryLessonStore();
    approve(store, OTHER);
    expect(marketingLessonTodo(store, CLIENT, step(), "t1", AT)).toBe("");
    expect(marketingLessonTodo(store, OTHER, step(), "t2", AT))
      .not.toBe("");
  });
});

describe("the record keeps what was learned from", () => {
  it("names a shown lesson the concept does not cite", () => {
    expect(marketingUncitedLessons(["a1b2c3d4-xx"], ["a1b2c3d4"]))
      .toEqual([]);
    expect(marketingUncitedLessons(["a1b2c3d4-xx", "ffff0000-yy"],
      ["a1b2c3d4"])).toEqual(["ffff0000-yy"]);
  });
  it("finds a rejected concept dropped from the next version", () => {
    expect(marketingLostRejections([rejected, concept("a")],
      [concept("a")])).toEqual(["glass-cube"]);
    expect(marketingLostRejections([rejected], [rejected, concept("a")]))
      .toEqual([]);
  });
});

describe("the owner drops concepts (LEDGER 4ld, 4lb)", () => {
  it("keeps them as dropped with the reason, and feeds the loop", () => {
    const list = [concept("a"), concept("b"), concept("c")];
    const r = marketingOwnerDrop(list, [], ["a", "b"], "One headline.",
      "C-0001-J001");
    expect(r.shown).toEqual({ order: "C-0001-J001",
      step: "website-concept", shown: ["a", "b", "c"], picked: null });
    expect(r.list.map((c) => c.status)).toEqual(["dropped", "dropped",
      "approved"]);
    expect(r.list[0]!.rejectedWhy).toBe("One headline.");
    expect(r.comments.map((m) => m.by)).toEqual(["owner", "owner"]);
    const store = marketingMemoryLessonStore();
    const made = marketingConceptLessons(store, CLIENT, r.list, r.comments,
      AT);
    expect(made[0]).toMatchObject({ trigger: "client-amend",
      proposedBy: "account-manager", ground: "taste" });
    expect((made[0]!.quotes ?? []).join(" ")).toContain("One headline.");
  });
  it("refuses a concept that is not there and an empty reason", () => {
    expect(() => marketingOwnerDrop([concept("a")], [], ["z"], "x", "o"))
      .toThrow("not concepts of this job: z");
    expect(() => marketingOwnerDrop([concept("a")], [], ["a"], " ", "o"))
      .toThrow("reason is needed");
  });
});
