import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_ARTIFACTS,
  MARKETING_STANDING_RELEASES,
  MarketingAgentId,
  MarketingNeverId,
} from "@payroll/contract";
import { marketingIsMajor } from "../../src/marketing/major";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { LEVEL_1_ADAPTATIONS } from "./walkthrough-adapt";
import { WalkRefusal, dayOf } from "./walkthrough-kit";
import type { Alter, Id, Settings } from "./walkthrough-kit";
import { walk } from "./walkthrough-run";
import type { Walk } from "./walkthrough-run";
import { classOf, decide, recordOf } from "./walkthrough-standing";
import { PICTURE, VIDEO, walkPieces } from "./walkthrough-piece";
import { marketingCarriesArabic } from "../../src/marketing/arabic";

const major = (regulated: boolean) => marketingIsMajor({ firstStrategy: true,
  changesPositioning: false, budgetChange: 0, regulatedSector: regulated,
  largestAccount: false });

const settings = (level: 0 | 1 | 2, alter?: Alter): Settings => ({
  client: "walk-client", level, major: major(level === 1),
  ...(level === 1 ? { adapt: LEVEL_1_ADAPTATIONS } : {}),
  ...(alter ? { alter } : {}) });

const row = (id: string) => marketingLifecycleRow(id as Id);
const pick = (pred: (id: Id) => boolean): Id =>
  MARKETING_ARTIFACTS.find((a) => pred(a.id))?.id as Id;

function expectFinished(w: Walk) {
  const current = new Map(w.docs.map((d) => [d.envelope.artifact, d]));
  expect(current.size)
    .toBe(MARKETING_ARTIFACTS.filter((a) => a.inProduct).length);
  for (const e of MARKETING_ARTIFACTS.filter((a) => a.inProduct)) {
    const r = row(e.id);
    const docs = w.docs.filter((d) => d.envelope.artifact === e.id);
    const last = docs.sort((a, b) =>
      b.envelope.version - a.envelope.version)[0];
    const want = r?.release ? "released"
      : e.signOff === null ? "draft" : "signed-off";
    expect(last?.envelope.status, e.id).toBe(want);
  }
}

function once<T>(make: () => T): () => T {
  let v: T | undefined;
  return () => (v ??= make());
}

describe("walk: regulated, level 1", () => {
  const walked = once(() => walk(settings(1)));
  it("walks every artifact, the measurement plan twice", () => {
    const w = walked();
    expectFinished(w);
    expect(w.docs.length).toBe(MARKETING_ARTIFACTS.filter((a) => a.inProduct)
      .length + 1);
    expect(w.moves).toBeGreaterThan(40);
  });
  it("is refused at level 1 without the adaptation", () => {
    const bare = { ...settings(1), adapt: [] };
    expect(() => walk(bare)).toThrow(WalkRefusal);
    try { walk(bare); } catch (e) {
      expect(e).toMatchObject({ artifact: "community-rules",
        step: "release: parse", code: "schema" });
    }
  });
  it("lets a standing release carry the owner's class", () => {
    const w = walked();
    const based = ["content-calendar", "lifecycle-map"];
    const kinds = MARKETING_STANDING_RELEASES
      .filter((k) => k.basedOn !== null && based.includes(k.basedOn));
    // the lifecycle map bases no release: we send no campaigns (4uf)
    expect(kinds.length).toBe(1);
    for (const kind of kinds) {
      const c = classOf(kind, "level1");
      expect(c, kind.id).toBeDefined();
      if (!c) continue;
      const today = dayOf(w.day + 1);
      const rec = recordOf(kind, w.docs, "walk-client", w.day);
      const ask = { client: "walk-client", today };
      expect(decide(c, { ...ask, level: 1 }, { record: rec }))
        .toEqual({ ok: true, basis: "standing" });
      expect(decide(c, { ...ask, level: 0 }, { record: rec }).ok).toBe(false);
      const ended = { ...rec, status: "ended" as const };
      expect(decide(c, { ...ask, level: 1 }, { record: ended }))
        .toMatchObject({ ok: false, code: "record-not-active" });
      expect(decide(c, { ...ask, level: 1 })).toMatchObject({ ok: false });
    }
  });
  it("keeps protective classes with their owner", () => {
    const w = walked();
    const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "protective");
    expect(c).toBeDefined();
    if (!c) return;
    const ask = { client: "walk-client", level: 1 as const,
      today: dayOf(w.day + 1) };
    expect(decide(c, ask)).toEqual({ ok: true, basis: "protective" });
    const other = MarketingAgentId.options.find((a) => a !== c.owner);
    expect(decide(c, ask, { agent: other as typeof c.owner }))
      .toMatchObject({ ok: false, code: "not-owner" });
  });
  // No paid class has a standing cell at level 1 (standing starts at
  // level 2), so the spend-cap proof is in the level-2 scenario below.
  it("needs a person for paid actions at level 1", () => {
    const w = walked();
    const paid = MARKETING_ACTION_CLASSES.filter((c) => c.kind === "paid"
      && c.level1 === "person");
    expect(paid.length).toBeGreaterThan(0);
    for (const c of paid) {
      const ask = { client: "walk-client", level: 1 as const,
        today: dayOf(w.day + 1) };
      expect(decide(c, ask, { amount: "10.00" }).ok, c.id).toBe(false);
    }
  });
});

describe("walk: not regulated, level 2", () => {
  const walked = once(() => walk(settings(2)));
  it("walks every artifact with the approval needed", () => {
    const w = walked();
    expectFinished(w);
    expect(w.docs.some((d) => d.envelope.approval)).toBe(true);
  });
  const kindOf = (w: Walk) => MARKETING_STANDING_RELEASES.find((k) =>
    classOf(k, "level2") && !classOf(k, "level1") && (k.basedOn === null
    || w.docs.some((d) => d.envelope.artifact === k.basedOn)));
  it("refuses a standing cell with no record, allows it with one", () => {
    const w = walked();
    const kind = kindOf(w);
    expect(kind).toBeDefined();
    if (!kind) return;
    const c = classOf(kind, "level2");
    if (!c) return;
    const ask = { client: "walk-client", level: 2 as const,
      today: dayOf(w.day + 1) };
    const rec = recordOf(kind, w.docs, "walk-client", w.day);
    expect(decide(c, ask)).toMatchObject({ ok: false, code: "no-record" });
    expect(decide(c, ask, { record: rec }))
      .toEqual({ ok: true, basis: "standing" });
    const flag = MarketingNeverId.options[0] as MarketingNeverId;
    expect(decide(c, ask, { record: rec, flags: [flag] }))
      .toMatchObject({ ok: false, code: "flagged" });
  });
  it("refuses a paid class above its cap", () => {
    const w = walked();
    const paid = MARKETING_STANDING_RELEASES.find((k) =>
      classOf(k, "level2")?.kind === "paid" && k.id === "released-paid-plan"
      && (k.basedOn === null
        || w.docs.some((d) => d.envelope.artifact === k.basedOn)));
    expect(paid).toBeDefined();
    if (!paid) return;
    const c = classOf(paid, "level2");
    if (!c) return;
    const rec = recordOf(paid, w.docs, "walk-client", w.day,
      { limits: { perActionCap: "100.00", budgetCap: "900.00" } });
    const ask = { client: "walk-client", level: 2 as const,
      today: dayOf(w.day + 1) };
    expect(decide(c, ask, { record: rec, amount: "100.00" }).ok).toBe(true);
    expect(decide(c, ask, { record: rec, amount: "100.01" }))
      .toMatchObject({ ok: false, code: "spend-above-limit" });
  });
});

describe("the walk fails when one step is altered", () => {
  const fails = (alter: Alter) => {
    try { walk(settings(2, alter)); } catch (e) {
      expect(e).toBeInstanceOf(WalkRefusal);
      return e as WalkRefusal;
    }
    throw new Error("the walk passed");
  };
  const live = (id: Id) => MARKETING_ARTIFACTS.find((a) => a.id === id);
  const signed = pick((id) => live(id)?.inProduct === true
    && live(id)?.signOff != null);
  const needing = pick((id) => row(id)?.clientApproval === "always"
    && row(id)?.release === true && live(id)?.inProduct === true
    && live(id)?.signOff != null);
  // The walk takes a document to review only on its way to a signer.
  const reviewed = pick((id) => MARKETING_ARTIFACTS.some((a) => a.id === id
    && a.signOff !== null && a.reviewers.length > 0));
  const gated = pick((id) => MARKETING_ARTIFACTS.some((a) =>
    a.id === id && a.inProduct)
    && MARKETING_ARTIFACTS.some((a) => a.id === row(id)?.needs[0]?.artifact
      && a.inProduct));
  it("skips a signer", () => {
    expect(fails({ skipSignOff: signed }).artifact).toBe(signed);
  });
  it("skips a client approval that is needed", () => {
    expect(fails({ skipClientApproval: needing }))
      .toMatchObject({ artifact: needing, code: "client-approval-missing" });
  });
  it("removes a need from what exists", () => {
    const need = row(gated)?.needs[0]?.artifact as Id;
    expect(fails({ dropNeed: { artifact: gated, need } }).code)
      .toBe("needs-missing");
  });
  it("lets a reviewer review who is not in the catalogue", () => {
    expect(fails({ outsiderReview: reviewed }))
      .toMatchObject({ artifact: reviewed, code: "not-reviewer" });
  });
});

describe("walk: a released calendar with a video slot and a picture slot",
  () => {
    const VIDEO_CHAIN = ["creative-brief", "copy-deliverable", "video-brief",
      "production-plan", "rough-cut", "grade-pass", "sound-pass",
      "video-deliverable"];
    const PICTURE_CHAIN = ["creative-brief", "copy-deliverable",
      "design-deliverable"];
    const keyed = (w: ReturnType<typeof walkPieces>, key: string) =>
      w.docs.filter((_d, i) => w.keys[i] === key);
    const startsOf = (w: ReturnType<typeof walkPieces>, key: string) =>
      w.starts.filter((x) => x.endsWith(`/${key}`))
        .map((x) => x.split("/")[0]);
    const both = once(() => walkPieces({ language: "both" }));

    it("starts the video's eight documents in order of work", () => {
      expect(startsOf(both(), VIDEO)).toEqual(VIDEO_CHAIN);
      expect(startsOf(both(), PICTURE).sort())
        .toEqual([...PICTURE_CHAIN].sort());
    });
    it("gives each document its reviewers and its signer", () => {
      for (const d of both().docs) {
        const e = MARKETING_ARTIFACTS.find((a) =>
          a.id === d.envelope.artifact);
        const by = d.envelope.reviews.map((r) => r.by);
        const arabic = marketingCarriesArabic(JSON.stringify(d.body));
        for (const r of e?.reviewers ?? []) {
          if (r !== "arabic-editor" || arabic) {
            expect(by, d.envelope.artifact).toContain(r);
          }
        }
        if (arabic) expect(by, d.envelope.artifact).toContain("arabic-editor");
        expect(d.envelope.signOff?.by ?? null, d.envelope.artifact)
          .toBe(e?.signOff);
      }
    });
    it("ends waiting for the client's approval of the video", () => {
      const w = both();
      expect(w.waiting.map((x) => `${x.kind} ${x.artifact} ${x.key}`))
        .toContain(`client-approve video-deliverable ${VIDEO}`);
      expect(w.waiting.every((x) => x.by === "client"
        || x.by === "person")).toBe(true);
      expect(w.docs.some((d) => d.envelope.status === "released"))
        .toBe(false);
      const v = keyed(w, VIDEO).find((d) =>
        d.envelope.artifact === "video-deliverable");
      expect(v?.envelope.status).toBe("signed-off");
      expect(v?.envelope.clientApproval).toBeUndefined();
    });
    it("starts no video document for the picture, nor a design for it",
      () => {
        const none = startsOf(both(), PICTURE);
        for (const a of ["video-brief", "production-plan",
          "video-deliverable"]) expect(none).not.toContain(a);
        expect(startsOf(both(), VIDEO)).not.toContain("design-deliverable");
      });
    const stuck = (alter: Parameters<typeof walkPieces>[0]["alter"],
      language: "both" | "en" = "both") =>
      startsOf(walkPieces({ language, alter }), VIDEO);
    it("starts no plan when the video brief's signer is skipped", () => {
      expect(stuck({ skipSignOff: "video-brief" })).toEqual(
        ["creative-brief", "copy-deliverable", "video-brief"]);
    });
    it("starts no deliverable when the plan's signer is skipped", () => {
      expect(stuck({ skipSignOff: "production-plan" }))
        .not.toContain("video-deliverable");
    });
    it("signs no deliverable when its reviewer is skipped", () => {
      const w = walkPieces({ language: "both", alter: { skipReview: {
        artifact: "video-deliverable", by: "quality-reviewer" } } });
      const v = w.docs.find((d, i) => w.keys[i] === VIDEO
        && d.envelope.artifact === "video-deliverable");
      expect(v?.envelope.status).toBe("in-review");
      expect(w.waiting.map((x) => `${x.kind} ${x.artifact}`))
        .not.toContain("client-approve video-deliverable");
    });
    it("asks the client for nothing before the video is signed", () => {
      const w = walkPieces({ language: "both",
        alter: { skipSignOff: "video-deliverable" } });
      expect(w.waiting.map((x) => `${x.kind} ${x.artifact}`))
        .not.toContain("client-approve video-deliverable");
    });
    it("holds the Arabic video for the sheet, not the English one", () => {
      expect(stuck({ without: ["arabic-brand-sheet"] })).toEqual([]);
      expect(stuck({ without: ["arabic-brand-sheet"] }, "en"))
        .toEqual(VIDEO_CHAIN);
      const w = walkPieces({ language: "both",
        alter: { without: ["arabic-brand-sheet"] } });
      expect(w.blocked.some((b) => b.key === VIDEO
        && b.why.includes("arabic-brand-sheet"))).toBe(true);
      expect(startsOf(w, PICTURE).sort()).toEqual([...PICTURE_CHAIN].sort());
    });
    it("starts no copy, design or video without the direction", () => {
      const w = walkPieces({ language: "en",
        alter: { without: ["creative-direction"] } });
      expect(w.starts.map((x) => x.split("/")[0]).sort())
        .toEqual(["creative-brief", "creative-brief"]);
    });
  });

describe("walk: a generated picture and a generated film of three shots",
  () => {
    const GENERATED = ["piece-is-generated", "piece-needs-compositing"];
    const FILM = ["creative-brief", "copy-deliverable", "video-brief",
      "production-plan", "generation-plan", "rough-cut", "grade-pass",
      "sound-pass", "composite-pass", "video-deliverable"];
    const STILL = ["creative-brief", "copy-deliverable", "production-plan",
      "generation-plan", "design-deliverable"];
    const startsOf = (w: ReturnType<typeof walkPieces>, key: string) =>
      w.starts.filter((x) => x.endsWith(`/${key}`))
        .map((x) => x.split("/")[0]);
    const walked = once(() => walkPieces({ language: "both",
      declared: GENERATED }));

    it("takes the film from the production plan to the signed film", () => {
      expect(startsOf(walked(), VIDEO)).toEqual(FILM);
      const last = walked().docs.find((d, i) => walked().keys[i] === VIDEO
        && d.envelope.artifact === "video-deliverable");
      expect(last?.envelope.status).toBe("signed-off");
    });
    it("takes the picture through its plans to the design", () => {
      expect(startsOf(walked(), PICTURE).sort()).toEqual([...STILL].sort());
    });
    it("has the film's three shots cut from generated assets", () => {
      const cut = walked().docs.find((d, i) => walked().keys[i] === VIDEO
        && d.envelope.artifact === "rough-cut");
      expect(cut?.body["shots"]).toHaveLength(3);
      const plan = walked().docs.find((d, i) => walked().keys[i] === VIDEO
        && d.envelope.artifact === "generation-plan");
      const films = (plan?.body["assets"] as { kind: string }[])
        .filter((a) => a.kind === "film-from-still");
      expect(films).toHaveLength(3);
    });
    it("has the plan reviewed by the specialists, the pass unsigned", () => {
      const doc = (a: string) => walked().docs.find((d, i) =>
        walked().keys[i] === VIDEO && d.envelope.artifact === a);
      const by = (a: string) => doc(a)?.envelope.reviews.map((r) => r.by);
      expect(by("production-plan")).toEqual([]);
      expect(by("generation-plan")).toEqual(["quality-reviewer"]);
      for (const a of ["grade-pass", "sound-pass", "composite-pass"]) {
        expect(doc(a)?.envelope.signOff, a).toBeUndefined();
        expect(doc(a)?.envelope.status, a).toBe("draft");
      }
      expect(doc("rough-cut")?.envelope.signOff?.by)
        .toBe("creative-director");
    });
    it("starts no cut before the generation plan is signed", () => {
      const w = walkPieces({ language: "both", declared: GENERATED,
        alter: { skipSignOff: "generation-plan" } });
      expect(startsOf(w, VIDEO)).not.toContain("rough-cut");
      expect(startsOf(w, PICTURE)).not.toContain("design-deliverable");
    });
    it("starts no pass before the cut is signed", () => {
      const w = walkPieces({ language: "both", declared: GENERATED,
        alter: { skipSignOff: "rough-cut" } });
      for (const a of ["grade-pass", "sound-pass", "composite-pass",
        "video-deliverable"]) expect(startsOf(w, VIDEO)).not.toContain(a);
    });
    it("starts no generation plan for a piece that is not generated", () => {
      const w = walkPieces({ language: "both" });
      expect(startsOf(w, VIDEO)).not.toContain("generation-plan");
      expect(startsOf(w, PICTURE)).not.toContain("production-plan");
    });
    it("starts no composite pass unless the plan declares compositing",
      () => {
        const w = walkPieces({ language: "both",
          declared: ["piece-is-generated"] });
        expect(startsOf(w, VIDEO)).not.toContain("composite-pass");
        expect(startsOf(w, VIDEO)).toContain("video-deliverable");
      });
  });
