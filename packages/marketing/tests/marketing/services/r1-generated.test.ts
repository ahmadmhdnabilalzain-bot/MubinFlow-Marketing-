// The orchestrator's scripted walk for a made-up client: one generated
// picture and one generated film of three shots, from the production
// plan to the signed film, and the rule that a paid request belongs to
// a signed generation plan.
import { describe, expect, it } from "vitest";
import {
  marketingGenerationAllows, marketingGenerationView,
  type MarketingGenerationRequest, type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingMediaRequest } from "../../../src/marketing";
import { CLIENT, PERIOD } from "./m2a-kit";
import {
  PICTURE_KEY, PIECE_IDS, VIDEO_KEY, calendarBody, onlyPieces, planned,
  w1Rig, type W1Rig,
} from "./w1-kit";

// The calendar says the picture is generated (the creative brief's
// choice); the video's own production plan declares it.
const PICTURE_MADE = ["studio", "generated"] as const;
const FILM = ["creative-brief", "copy-deliverable", "video-brief",
  "production-plan", "generation-plan", "rough-cut", "grade-pass",
  "sound-pass", "composite-pass", "video-deliverable"];
const STILL = ["creative-brief", "copy-deliverable", "production-plan",
  "generation-plan", "design-deliverable"];

async function walk(r: W1Rig, skip: (s: MarketingStep) => boolean = () =>
  false) {
  const order = (s: readonly MarketingStep[]) =>
    onlyPieces(s).filter((x) => !skip(x));
  for (let i = 0; i < 6; i += 1) {
    const w = await r.make({ order }).runClient({
      client: CLIENT, period: PERIOD });
    if (!w.ok) throw new Error(w.message);
    if (w.walk.ran.length === 0) return w.walk;
  }
  throw new Error("the walk did not settle");
}

async function docs(r: W1Rig) {
  const l = await r.ports.store.list(CLIENT, "document");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record).filter((d) =>
    PIECE_IDS.includes(d.envelope.artifact) && d.key !== undefined);
}
const of = (ds: Awaited<ReturnType<typeof docs>>, key: string) => ds
  .filter((d) => d.key === key);
const names = (ds: Awaited<ReturnType<typeof docs>>, key: string) =>
  of(ds, key).map((d) => d.envelope.artifact).sort();
const one = (ds: Awaited<ReturnType<typeof docs>>, key: string, a: string) =>
  of(ds, key).find((d) => d.envelope.artifact === a);

describe("a generated picture and a generated film of three shots", () => {
  it("takes the film from the production plan to the signed film",
    async () => {
      const r = await w1Rig();
      await planned(r, calendarBody(PICTURE_MADE));
      await walk(r);
      const ds = await docs(r);
      expect(names(ds, VIDEO_KEY)).toEqual([...FILM].sort());
      const status = (a: string) => one(ds, VIDEO_KEY, a)?.envelope.status;
      expect(status("production-plan")).toBe("signed-off");
      expect(status("generation-plan")).toBe("signed-off");
      expect(status("rough-cut")).toBe("signed-off");
      expect(status("video-deliverable")).toBe("signed-off");
      for (const a of ["grade-pass", "sound-pass", "composite-pass"]) {
        expect(status(a), a).toBe("draft");
      }
    }, 120_000);

  it("cuts three shots from three films made from three stills",
    async () => {
      const r = await w1Rig();
      await planned(r, calendarBody(PICTURE_MADE));
      await walk(r);
      const ds = await docs(r);
      const plan = one(ds, VIDEO_KEY, "generation-plan")?.body as
        { assets: { kind: string }[] };
      expect(plan.assets.filter((a) => a.kind === "picture")).toHaveLength(3);
      expect(plan.assets.filter((a) => a.kind === "film-from-still"))
        .toHaveLength(3);
      const cut = one(ds, VIDEO_KEY, "rough-cut")?.body as
        { shots: unknown[] };
      expect(cut.shots).toHaveLength(3);
    }, 120_000);

  it("takes the generated picture through its two plans to the design",
    async () => {
      const r = await w1Rig();
      await planned(r, calendarBody(PICTURE_MADE));
      await walk(r);
      const ds = await docs(r);
      expect(names(ds, PICTURE_KEY)).toEqual([...STILL].sort());
      expect(one(ds, PICTURE_KEY, "design-deliverable")?.envelope.status)
        .toBe("signed-off");
    }, 120_000);

  it("has each plan reviewed by who the catalogue names", async () => {
    const r = await w1Rig();
    await planned(r, calendarBody(PICTURE_MADE));
    await walk(r);
    const ds = await docs(r);
    const by = (a: string) => one(ds, VIDEO_KEY, a)?.envelope.reviews
      .map((x) => x.by);
    expect(by("production-plan")).toEqual(expect.arrayContaining([
      "social-media-manager", "generation-specialist", "film-editor"]));
    expect(by("generation-plan")).toEqual(expect.arrayContaining([
      "quality-reviewer", "sound-designer"]));
    expect(by("video-deliverable")).toEqual(expect.arrayContaining([
      "quality-reviewer", "social-media-manager"]));
    expect(one(ds, VIDEO_KEY, "video-deliverable")?.envelope.author)
      .toBe("film-editor");
  }, 120_000);

  it("starts no generation plan for a picture that is not generated",
    async () => {
      const r = await w1Rig();
      await planned(r, calendarBody());
      await walk(r);
      const ds = await docs(r);
      expect(names(ds, PICTURE_KEY)).toEqual(["copy-deliverable",
        "creative-brief", "design-deliverable"]);
      expect(names(ds, VIDEO_KEY)).toEqual([...FILM].sort());
    }, 120_000);

  it("starts no cut and no design before the generation plan is signed",
    async () => {
      const r = await w1Rig();
      await planned(r, calendarBody(PICTURE_MADE));
      await walk(r, (s) => s.artifact === "generation-plan"
        && s.kind === "sign-off");
      const ds = await docs(r);
      expect(names(ds, VIDEO_KEY)).not.toContain("rough-cut");
      expect(names(ds, PICTURE_KEY)).not.toContain("design-deliverable");
    }, 120_000);

  it("starts no pass before the cut is signed", async () => {
    const r = await w1Rig();
    await planned(r, calendarBody(PICTURE_MADE));
    await walk(r, (s) => s.artifact === "rough-cut"
      && s.kind === "sign-off");
    const ds = await docs(r);
    for (const a of ["grade-pass", "sound-pass", "composite-pass",
      "video-deliverable"]) expect(names(ds, VIDEO_KEY)).not.toContain(a);
  }, 120_000);
});

describe("the rule reads the Media port's own request", () => {
  // Type-checked: a `MarketingMediaRequest` is a request of the rule.
  const asRule = (r: MarketingMediaRequest): MarketingGenerationRequest => r;
  it("allows a stored plan's asset and refuses a draft plan", async () => {
    const r = await w1Rig();
    await planned(r, calendarBody(PICTURE_MADE));
    await walk(r);
    const ds = await docs(r);
    const stored = one(ds, VIDEO_KEY, "generation-plan");
    expect(stored).toBeDefined();
    if (!stored) return;
    const view = marketingGenerationView({ envelope: stored.envelope,
      body: stored.body as never });
    const first = view.assets[0];
    const req = { piece: "p1", stepId: first?.id ?? "", model:
      first?.model ?? "" } as MarketingMediaRequest;
    const facts = { request: asRule(req), plan: view,
      estimate: (first?.estimate ?? 0) / (first?.attempts ?? 1),
      history: [] };
    expect(marketingGenerationAllows(facts).ok).toBe(true);
    expect(marketingGenerationAllows({ ...facts, plan: { ...view,
      status: "draft" } })).toMatchObject({ ok: false,
      code: "plan-not-signed" });
  }, 120_000);
});
