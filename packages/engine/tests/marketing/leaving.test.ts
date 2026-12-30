import { describe, expect, it } from "vitest";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { entryOf, docOf, facts, FULL } from "./e4-kit";
import {
  marketingLifecycleRow as rowOf,
  marketingScreenOf,
  marketingServiceOf,
} from "../../src/marketing/common";
import { MARKETING_ARTIFACTS } from "@payroll/contract";

/** A document the client approves, of a service with a signer and no
 * approver, and the scope without that service. Social has none now: its
 * plan documents are the managers' to release. */
const ASKS = MARKETING_ARTIFACTS.find((a) => a.inProduct
  && marketingServiceOf(a.id) !== null && a.signOff !== null
  && a.approval === null && rowOf(a.id as never)?.release
  && rowOf(a.id as never)!.clientApproval === "always")!.id;
const small = FULL.filter((s) => s !== marketingServiceOf(ASKS as never));
const mine = (pred: (id: string) => boolean) => MARKETING_ARTIFACTS.find(
  (a) => a.inProduct && marketingServiceOf(a.id)
    === marketingServiceOf(ASKS as never) && pred(a.id))!.id;
const run = (status: string, id: string, over = {}) => marketingNextSteps(
  [docOf(id, { status: status as never, ...over })],
  facts({ scope: small }));
const kinds = (r: ReturnType<typeof run>) => r.ok
  ? r.steps.filter((s) => s.kind !== "start").map((s) => s.kind) : [];
const blocked = (r: ReturnType<typeof run>) => r.ok ? r.blocked : [];

describe("a document that leaves scope while in flight", () => {
  const signed = ASKS;
  const reviewed = mine((id) => entryOf(id).signOff !== null
    && entryOf(id).reviewers.length > 0);
  it("a draft: no agent step, and it says it waits for the submit", () => {
    const r = run("draft", signed);
    expect(kinds(r)).toEqual([]);
    expect(blocked(r)).toMatchObject([{ artifact: signed,
      why: expect.stringMatching(/out of scope.*submit by/) }]);
  });
  it("changes requested: the same", () => {
    expect(kinds(run("changes-requested", signed))).toEqual([]);
    expect(blocked(run("changes-requested", signed))).toHaveLength(1);
  });
  it("in review: no review, and it says who is awaited", () => {
    const r = run("in-review", reviewed, { carriesArabic: true });
    expect(kinds(r)).toEqual([]);
    expect(blocked(r)[0]?.why).toMatch(/out of scope.*review by/);
  });
  it("signed off, awaiting the client: the client step stays", () => {
    const r = run("signed-off", signed);
    expect(kinds(r)).toEqual(["client-approve"]);
    expect(blocked(r)).toEqual([]);
  });
  it("signed off and approved: the release stays", () => {
    const r = run("signed-off", signed, { clientApproved: true });
    expect(kinds(r)).toEqual(["release"]);
  });
  it("signed off awaiting the approver: the agent step is blocked", () => {
    const id = "marketing-strategy";
    expect(entryOf(id).approval).not.toBeNull();
    const r = marketingNextSteps([docOf(id, { status: "signed-off" })],
      facts({ scope: [], major: true }));
    expect(r.ok && r.steps).toEqual([]);
    expect(r.ok && r.blocked[0]?.why).toMatch(/out of scope.*approve by/);
  });
  it.each(["released", "superseded"])("%s: nothing to say", (status) => {
    const r = run(status, signed);
    expect(kinds(r)).toEqual([]);
    expect(blocked(r)).toEqual([]);
  });
  it("is back on the list once it is in scope again", () => {
    const r = marketingNextSteps([docOf(signed, { status: "draft" })],
      facts());
    expect(r.ok && r.steps.map((s) => s.kind)).toContain("submit");
  });
});

describe("level 0 holds back, and says what", () => {
  const id = "budget-allocation";
  const reasons = (hold: "paused" | "no-plan", status: string) =>
    marketingNextSteps([docOf(id, { status: status as never })],
      facts({ level: 0, hold }));
  it("paused: drafting goes on, release and approval wait", () => {
    const draft = reasons("paused", "draft");
    expect(draft.ok && draft.steps.map((s) => s.kind)).toEqual(["submit"]);
    const signed = reasons("paused", "signed-off");
    expect(signed.ok && signed.steps).toEqual([]);
    expect(signed.ok && signed.blocked[0]?.why).toMatch(/paused/);
  });
  it("no plan: an opening document is its manager's to release", () => {
    const signed = reasons("no-plan", "signed-off");
    expect(signed.ok && signed.steps.filter((s) => s.kind !== "start")
      .map((s) => s.kind)).toEqual(["release"]);
  });
  it("no plan: a document no opening screen lists still waits", () => {
    const other = MARKETING_ARTIFACTS.find((a) => a.inProduct
      && a.signOff !== null && marketingScreenOf(a.id) === "batch"
      && rowOf(a.id)!.clientApproval !== "none")!.id;
    const r = marketingNextSteps([docOf(other, { status: "signed-off" })],
      facts({ level: 0, hold: "no-plan" }));
    expect(r.ok && r.steps.filter((s) => s.kind !== "start")).toEqual([]);
    expect(r.ok && r.blocked[0]?.why).toMatch(/no approved plan/);
  });
  it("with no reason given, level 0 is treated as paused", () => {
    const r = marketingNextSteps([docOf(id, { status: "signed-off" })],
      facts({ level: 0 }));
    expect(r.ok && r.steps).toEqual([]);
  });
});
