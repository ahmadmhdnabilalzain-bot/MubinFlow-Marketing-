import { describe, expect, it } from "vitest";
import { change, changed } from "../change-parts";
import {
  CLIENT, m2aRig, runFor, said, storeDoc, submission,
  getDoc,
} from "./m2a-kit";

const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
type Rig = Awaited<ReturnType<typeof m2aRig>>;
const REF = { artifact: "marketing-strategy", version: 1 };

/** A strategy submitted into review by its producer, through the tool. */
async function strategy(r: Rig) {
  const { host } = await runFor(r, "marketing-strategist", "start",
    "marketing-strategy");
  const a = ASK(await host.call("artifact_submit",
    submission("marketing-strategy", 1, "for-review")));
  if (!a.ok) throw new Error(a.message);
}
const review = async (r: Rig, agent: string, verdict = "agree",
  extra: object = {}) => ASK(await (await runFor(r, agent, "review",
  "marketing-strategy")).host.call("review_record",
  { client: CLIENT, ref: REF, verdict, ...extra }));
const decide = async (r: Rig, agent: string, kind: string, decision:
  string, openItems: unknown[] = [], step = kind === "approval"
  ? "approve" : "sign-off") => ASK(await (await runFor(r, agent, step,
  "marketing-strategy")).host.call("signoff_decide", { client: CLIENT,
  ref: REF, kind, decision, openItems: decision === "return"
    ? changed(openItems as { item: string }[]) : openItems }));
const envelope = async (r: Rig) => {
  const g = await getDoc(r, "marketing-strategy", 1);
  if (!g.ok) throw new Error(g.message);
  return g.record.envelope;
};

describe("tool host: review_record", () => {
  it("records a required reviewer's verdict", async () => {
    const r = await m2aRig();
    await strategy(r);
    expect((await review(r, "creative-director")).ok).toBe(true);
    const e = await envelope(r);
    expect(e.reviews.map((x) => `${x.by}:${x.verdict}`))
      .toEqual(["creative-director:agree"]);
    expect(e.status).toBe("in-review");
  });
  it("makes a change of a blocking point", async () => {
    const r = await m2aRig();
    await strategy(r);
    expect(said(await review(r, "creative-director", "change")))
      .toMatch(/^move-refused: The points make this review agree/);
    expect((await review(r, "creative-director", "change", { note:
      "Tighten it.", points: [{ id: "cd-1", ...change("Tighten it."),
        rule: "the strategy is specific", kind: "blocking",
        ground: "fact" }] })).ok).toBe(true);
  });
  it("refuses a second review by the same reviewer", async () => {
    const r = await m2aRig();
    await strategy(r);
    await review(r, "performance-lead");
    expect(said(await review(r, "performance-lead")))
      .toMatch(/^move-refused/);
  });
  it("lets the engine refuse an agent that does not review it", async () => {
    const r = await m2aRig();
    await strategy(r);
    expect(said(await review(r, "copywriter"))).toMatch(/move-refused/);
  });
  it("refuses a review of a document that is not the step's", async () => {
    const r = await m2aRig();
    await strategy(r);
    const { host } = await runFor(r, "creative-director", "review",
      "marketing-strategy");
    expect(said(ASK(await host.call("review_record", { client: CLIENT,
      ref: { artifact: "client-brief", version: 1 }, verdict: "agree" }))))
      .toMatch(/not-your-step/);
  });
  it("refuses a review of a draft", async () => {
    const r = await m2aRig();
    await storeDoc(r, "marketing-strategy", 1, "draft");
    expect(said(await review(r, "creative-director")))
      .toMatch(/move-refused/);
  });
});

describe("tool host: signoff_decide", () => {
  it("refuses a sign-off while a required review is missing",
    async () => {
      const r = await m2aRig();
      await strategy(r);
      expect(said(await decide(r, "account-manager", "sign-off", "pass")))
        .toMatch(/move-refused: A required review/);
    });
  it("passes after every review, and only the signer decides", async () => {
    const r = await m2aRig();
    await strategy(r);
    await review(r, "creative-director");
    expect(said(await decide(r, "copywriter", "sign-off", "pass")))
      .toMatch(/move-refused/);
    expect((await decide(r, "account-manager", "sign-off", "pass")).ok)
      .toBe(true);
    expect((await envelope(r)).status).toBe("signed-off");
  });
  it("returns with open items, which the document keeps", async () => {
    const r = await m2aRig();
    await strategy(r);
    const items = [{ item: "Name the channel mix", owner:
      "marketing-strategist" }];
    expect(said(await decide(r, "account-manager", "sign-off", "return")))
      .toMatch(/^bad-input/);
    expect((await decide(r, "account-manager", "sign-off", "return",
      items)).ok).toBe(true);
    const e = await envelope(r);
    expect(e.status).toBe("changes-requested");
    expect(e.openItems.map((o) => o.item)).toEqual(["Name the channel mix"]);
  });
  it("takes the director's approval of a major strategy", async () => {
    const r = await m2aRig();
    await strategy(r);
    await review(r, "creative-director");
    await decide(r, "account-manager", "sign-off", "pass");
    expect(said(await decide(r, "account-manager", "approval", "pass",
      [], "approve"))).toMatch(/move-refused/);
    expect((await decide(r, "managing-director", "approval", "pass")).ok)
      .toBe(true);
    expect((await envelope(r)).approval?.by).toBe("managing-director");
  });
});
