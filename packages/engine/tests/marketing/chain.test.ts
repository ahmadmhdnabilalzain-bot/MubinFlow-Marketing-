// The whole chain by the product's own rules: from a released calendar
// (one generated picture, one carousel, one generated film of three
// shots) the engine's next steps alone lead to every document of each
// piece, each signed by its signer, to pieces ready for the client. No
// model, and no start written by hand: a step is taken only because
// `marketingNextSteps` named it. Then: something starts every document.
import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, MARKETING_LIFECYCLE, MARKETING_PIECE_DOCUMENTS,
  MARKETING_CAMPAIGN_DOCUMENTS, MARKETING_STARTS_ON,
} from "@payroll/contract";
import { marketingCarriesArabic } from "../../src/marketing/arabic";
import { marketingCatalogueEntry as catalogue,
  marketingLifecycleRow as lifecycle } from "../../src/marketing/common";
import { marketingConditions } from "../../src/marketing/conditions";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingStep } from "../../src/marketing/lifecycle";
import { marketingPlanTriggers } from "../../src/marketing/plan-triggers";
import { marketingReviewersNotAsked } from "../../src/marketing/reviewers-when";
import { FULL_SCOPE, PERIOD, WalkRefusal, assertParses, dayOf, freshDoc }
  from "./walkthrough-kit";
import type { Doc, Id } from "./walkthrough-kit";
import { applyOrStop, moveOfStep } from "./walkthrough-steps";
import { loadFixture } from "../../../contract/tests/marketing-fixture";

type Row = Record<string, any>;
const PICTURE = "rim-202612-001";
const CAROUSEL = "rim-202612-002";
const FILM = "rim-202612-003";

const SLOTS: { key: string; type: string; made: string }[] = [
  { key: PICTURE, type: "static", made: "generated" },
  { key: CAROUSEL, type: "carousel", made: "studio" },
  { key: FILM, type: "reel", made: "generated" },
];

function calendar(): Row {
  const b = (loadFixture("content-calendar") as { body: Row }).body;
  const ids = SLOTS.map((s) => s.key.replace(/-/g, "_"));
  const rows = (k: string, f: (r: Row, i: number) => Row) => ids.map(
    (id, i) => f({ ...(b[k][i % b[k].length] as Row), id }, i));
  return { ...b, postSlots: rows("postSlots", (r) => r),
    postContent: rows("postContent", (r, i) => ({ ...r,
      contentType: SLOTS[i]?.type, made: SLOTS[i]?.made })),
    postMessage: rows("postMessage", (r) => ({ ...r, language: "en" })),
    postAssetsAndApprovals: rows("postAssetsAndApprovals", (r) => r) };
}

const signed = (artifact: string) => ({ artifact: artifact as Id,
  version: 1, status: "signed-off" as const, clientApproved: true,
  period: PERIOD });
const GIVEN = ["marketing-strategy", "content-pillars", "research-dossier",
  "agency-recommendation",
  "brand-guidelines", "arabic-brand-sheet", "usage-report"];
const THE_CHAIN = new Set<string>(["creative-direction",
  ...Object.values(MARKETING_PIECE_DOCUMENTS).flat() as string[]]);
const agent = (x: MarketingStep) => x.by !== "person" && x.by !== "client";

type Walk = { docs: Doc[]; keys: (string | undefined)[]; steps: number;
  waiting: MarketingStep[]; blocked: { why: string }[]; idle: number };

function have(docs: readonly Doc[], keys: readonly (string | undefined)[]) {
  return [...GIVEN.map(signed), { ...signed("content-calendar"),
    status: "released" as const },
  ...docs.map((d, i) => ({ artifact: d.envelope.artifact,
    version: d.envelope.version, status: d.envelope.status,
    clientApproved: d.envelope.clientApproval !== undefined,
    ...(lifecycle(d.envelope.artifact)?.cadence === "once" ? {}
      : { period: PERIOD }),
    ...(keys[i] ? { key: keys[i] as string } : {}),
    reviewedBy: d.envelope.reviews.map((r) => r.by),
    approved: d.envelope.approval !== undefined,
    carriesArabic: marketingCarriesArabic(JSON.stringify(d.body)),
    requiredReviewers: (catalogue(d.envelope.artifact)?.reviewers ?? [])
      .filter((r) => !marketingReviewersNotAsked(d.envelope.artifact,
        d.body).includes(r)) }))];
}

function steps(docs: Doc[], keys: (string | undefined)[], day: number,
  declared: string[]) {
  const held = marketingConditions({ inScope: [...FULL_SCOPE], planIds: [],
    declared });
  const triggers = marketingPlanTriggers([{ artifact: "content-calendar",
    version: 1, status: "released", period: PERIOD, body: calendar() }]);
  const r = marketingNextSteps(have(docs, keys) as never, {
    client: "walk-client", period: PERIOD, today: dayOf(day), level: 1,
    scope: [...FULL_SCOPE], major: false,
    conditions: held.ok ? held.held : [], triggers,
    requiredReviewers: [...new Set(MARKETING_ARTIFACTS.flatMap((a) =>
      a.reviewers))] });
  if (!r.ok) throw new WalkRefusal("chain", "next-steps", r.code);
  return { steps: r.steps.filter((x) => THE_CHAIN.has(x.artifact)),
    // A trigger whose document exists is answered "Already made.": it
    // blocks nothing.
    blocked: r.blocked.filter((b) => b.why !== "Already made."
      && (b.artifact === undefined || THE_CHAIN.has(b.artifact))) };
}

function take(docs: Doc[], keys: (string | undefined)[], st: MarketingStep,
  day: number) {
  const e = catalogue(st.artifact);
  const r = lifecycle(st.artifact);
  const date = dayOf(day);
  if (!e || !r) throw new WalkRefusal(st.artifact, st.kind, "unknown");
  if (st.kind === "start") {
    const d = freshDoc(st.artifact, 1, date, "walk-client", docs);
    assertParses(d, "draft");
    docs.push(d);
    keys.push(st.key);
    return;
  }
  const i = docs.findIndex((x, n) => x.envelope.artifact === st.artifact
    && keys[n] === st.key);
  const doc = docs[i] as Doc;
  const move = moveOfStep(st, e, r, date, 1);
  if (!move) throw new WalkRefusal(st.artifact, st.kind, "no-move");
  const arabic = marketingCarriesArabic(JSON.stringify(doc.body));
  const asked = e.reviewers.filter((x) => !marketingReviewersNotAsked(
    st.artifact, doc.body).includes(x));
  docs[i] = applyOrStop(doc, move, { today: date, major: false,
    requiredReviewers: asked, carriesArabic: arabic, newerSignedOff: true });
}

/** Takes every step an agent is asked for, and nothing else, until none. */
function walk(declared: string[] = ["piece-needs-compositing"]): Walk {
  const docs: Doc[] = [];
  const keys: (string | undefined)[] = [];
  let n = 0;
  let idle = 0;
  for (let day = 1; day < 400; day += 1) {
    const now = steps(docs, keys, day, declared);
    const next = now.steps.find(agent);
    // Never nothing to do while documents wait on something unmet.
    if (!next && now.steps.length === 0 && now.blocked.length > 0) idle += 1;
    if (!next) {
      return { docs, keys, steps: n, idle,
        waiting: now.steps.filter((x) => !agent(x)),
        blocked: now.blocked };
    }
    take(docs, keys, next, day);
    n += 1;
  }
  throw new WalkRefusal("chain", "walk", "no-end");
}

const once = <T>(f: () => T) => { let v: T | undefined; return () =>
  (v ??= f()); };
const done = once(() => walk());
const made = (w: Walk, key: string | undefined) => w.docs
  .filter((_d, i) => w.keys[i] === key).map((d) => d.envelope.artifact)
  .sort();

describe("the whole chain from a released calendar, by the next steps", () => {
  it("starts the creative direction by itself, once, before any slot", () => {
    const w = done();
    const dir = w.docs.filter((d) => d.envelope.artifact
      === "creative-direction");
    expect(dir).toHaveLength(1);
    expect(w.keys[w.docs.indexOf(dir[0] as Doc)]).toBeUndefined();
    expect(dir[0]?.envelope.status).toBe("signed-off");
  });
  it("makes every document of the generated film", () => {
    expect(made(done(), FILM)).toEqual(["composite-pass", "copy-deliverable",
      "creative-brief", "generation-plan", "grade-pass", "production-plan",
      "rough-cut", "sound-pass", "video-brief", "video-deliverable"]);
  });
  it("makes every document of the generated picture", () => {
    expect(made(done(), PICTURE)).toEqual(["copy-deliverable",
      "creative-brief", "design-deliverable", "generation-plan",
      "production-plan"]);
  });
  it("makes every document of the carousel, and no plan for it", () => {
    expect(made(done(), CAROUSEL)).toEqual(["copy-deliverable",
      "creative-brief", "design-deliverable"]);
  });
  it("has the film's three shots, each cut from a generated film", () => {
    const w = done();
    const of = (a: string) => w.docs.find((d, i) => w.keys[i] === FILM
      && d.envelope.artifact === a)?.body;
    expect(of("rough-cut")?.["shots"]).toHaveLength(3);
    const films = (of("generation-plan")?.["assets"] as { kind: string }[])
      .filter((a) => a.kind === "film-from-still");
    expect(films).toHaveLength(3);
  });
  it("has each document signed by its signer where it has one", () => {
    for (const d of done().docs) {
      const e = catalogue(d.envelope.artifact);
      if (e?.signOff == null) {
        expect(d.envelope.signOff, d.envelope.artifact).toBeUndefined();
      } else {
        expect(d.envelope.signOff?.by, d.envelope.artifact).toBe(e.signOff);
        expect(d.envelope.status, d.envelope.artifact).toBe("signed-off");
      }
    }
  });
  it("is never idle while a document is blocked, and ends with none", () => {
    const w = done();
    expect(w.idle).toBe(0);
    expect(w.blocked.map((b: any) => `${b.artifact}/${b.key}: ${b.why}`))
      .toEqual([]);
  });
  it("ends waiting only for the client or a person, on the pieces", () => {
    const w = done();
    expect(w.waiting.length).toBeGreaterThan(0);
    expect(w.waiting.every((x) => x.by === "client" || x.by === "person"))
      .toBe(true);
    const asked = w.waiting.map((x) => `${x.kind} ${x.artifact}`);
    expect(asked).toContain("client-approve design-deliverable");
    expect(asked).toContain("client-approve video-deliverable");
  });
  it("makes no composite pass where the plan does not declare one", () => {
    const w = walk([]);
    expect(made(w, FILM)).not.toContain("composite-pass");
    expect(made(w, FILM)).toContain("video-deliverable");
    expect(w.idle).toBe(0);
  });
});

// Something starts every catalogued document, or a person does and the
// reason is written here. A document added tomorrow that nothing starts
// fails this until it is started or listed.
const SELF = ["once", "monthly", "weekly", "quarterly"];
const BY_EVENT: Record<string, string> = {
  "work-request": "a client's request (the host's `client-request`)",
  escalation: "a deauthorisation or a data deletion (the host's events)",
  "meeting-notes": "the host, when a chair closes a meeting",
};
const BY_PERSON: Record<string, string> = {
  "change-order": "the account manager, when a request goes past scope",
  "review-decision": "the reviewer's own record tool, on a decision",
  "disclosure-record": "the quality reviewer, beside each review decision",
  "publishing-log": "the social media manager, when a post is published",
  sop: "the operations manager, when a way of working is settled",
  "usage-report": "the operations manager, at each signed step and delivery",
};
// Found by this test: nothing starts them. Each leaves this list when it
// is started; it is empty now.
const NOTHING_STARTS: string[] = [];

describe("something starts every catalogued document", () => {
  const piece = new Set(Object.values(MARKETING_PIECE_DOCUMENTS)
    .flat() as string[]);
  const campaign = new Set<string>(MARKETING_CAMPAIGN_DOCUMENTS);
  const inProduct = MARKETING_ARTIFACTS.filter((a) => a.inProduct);
  const starter = (id: string) => {
    const word = (MARKETING_LIFECYCLE as Record<string, { cadence: string }>)
      [id]?.cadence ?? "";
    if (SELF.includes(word)) return `itself (${word})`;
    if (piece.has(id)) return "a slot of a released calendar";
    if (campaign.has(id)) return "a campaign of a released paid plan";
    const by = Object.entries(MARKETING_STARTS_ON).find(([, rules]) =>
      (rules as readonly { starts: readonly string[] }[]).some((r) =>
        r.starts.includes(id)));
    if (by) return `a document of ${by[0]} that has reached its status`;
    return BY_EVENT[id] ?? BY_PERSON[id] ?? null;
  };
  it.each(inProduct.map((a) => [a.id]))("%s", (id) => {
    if (NOTHING_STARTS.includes(id as string)) {
      expect(starter(id as string), `${id} is started now: unlist it`)
        .toBeNull();
    } else {
      expect(starter(id as string), `nothing starts ${id}`).not.toBeNull();
    }
  });
  it("lists only documents that exist", () => {
    const ids = inProduct.map((a) => a.id as string);
    for (const k of [...Object.keys(BY_EVENT), ...Object.keys(BY_PERSON),
      ...NOTHING_STARTS]) expect(ids).toContain(k);
  });
});

describe("what a document starts when it reaches a status", () => {
  const sign = (artifact: string, status: string, key?: string) => ({
    artifact, version: 1, status, clientApproved: true, period: PERIOD,
    ...(key ? { key } : {}) });
  const base = ["marketing-strategy", "measurement-plan", "usage-report"]
    .map((a) => sign(a, "signed-off"));
  const startsOf = (docs: object[], bodies: object[] = []) => {
    const triggers = marketingPlanTriggers(bodies as never);
    const held = marketingConditions({ inScope: [...FULL_SCOPE],
      planIds: [], declared: [] });
    const r = marketingNextSteps([...base, ...docs] as never, {
      client: "walk-client", period: PERIOD, today: dayOf(3), level: 1,
      scope: [...FULL_SCOPE], major: false,
      conditions: held.ok ? held.held : [], triggers });
    if (!r.ok) throw new WalkRefusal("starts", "next-steps", r.code);
    return r.steps.filter((x) => x.kind === "start")
      .map((x) => `${x.artifact}/${x.key}`);
  };
  const doc = (artifact: string, status: string, key?: string,
    body?: unknown) => ({ ...sign(artifact, status, key), body });

  it("starts the page build when its spec is signed off, same key", () => {
    const spec = doc("landing-page-spec", "signed-off", "camp-a");
    expect(startsOf([sign("landing-page-spec", "signed-off", "camp-a")],
      [spec])).toContain("landing-page-build/camp-a");
    const early = doc("landing-page-spec", "in-review", "camp-a");
    expect(startsOf([sign("landing-page-spec", "in-review", "camp-a")],
      [early])).not.toContain("landing-page-build/camp-a");
  });
  it("starts the QA report when the build is submitted for review", () => {
    const spec = sign("landing-page-spec", "released", "camp-a");
    const build = (status: string) => [spec, sign("landing-page-build",
      status, "camp-a")];
    const body = (status: string) => [doc("landing-page-spec", "released",
      "camp-a"), doc("landing-page-build", status, "camp-a")];
    expect(startsOf(build("draft"), body("draft")))
      .not.toContain("qa-report/camp-a");
    for (const s of ["in-review", "signed-off", "released"]) {
      expect(startsOf(build(s), body(s)), s)
        .toContain("qa-report/camp-a");
    }
  });
  it("starts an email campaign for each flow of a signed lifecycle map",
    () => {
      const map = loadFixture("lifecycle-map").body;
      const keys = (map.flows.flows as { flow: string }[]).map((f) =>
        `email-campaign/${f.flow.toLowerCase().replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")}`);
      const have = [sign("lifecycle-map", "signed-off"),
        sign("access-checklist", "signed-off")];
      const started = startsOf(have, [doc("lifecycle-map", "signed-off",
        undefined, map)]);
      expect(keys.length).toBeGreaterThan(1);
      for (const k of keys) expect(started).toContain(k);
      expect(startsOf([sign("lifecycle-map", "in-review")],
        [doc("lifecycle-map", "in-review", undefined, map)]).filter((x) =>
        x.startsWith("email-campaign"))).toEqual([]);
    });
});
