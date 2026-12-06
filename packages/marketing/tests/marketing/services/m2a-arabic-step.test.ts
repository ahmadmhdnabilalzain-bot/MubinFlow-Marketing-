import { describe, expect, it } from "vitest";
import { marketingReadView } from "../../../src/marketing";
import {
  marketingStepsOf, marketingTriggers,
} from "../../../src/marketing/services/orchestrator-steps";
import {
  CLIENT, PERIOD, docOf, m2aRig, runFor, said, type M2aRig,
} from "./m2a-kit";

const REF = { artifact: "client-brief", version: 2 };
const NAME = "مخبز الأمل";

/** A second version of the client brief, in review, with or without an
 * Arabic name in its body. */
async function briefInReview(r: M2aRig, arabic: boolean) {
  const one = await docOf(r, "client-brief", 1);
  if (!one) throw new Error("no brief");
  const { signOff: _s, clientApproval: _c, ...env } = one.record.envelope;
  const body = JSON.parse(JSON.stringify(one.record.body)
    .replace(/[؀-ۿ]+/g, "a"));
  body.snapshot.tradeName = arabic ? NAME : "Demo Bakery";
  const w = await r.ports.store.create(CLIENT, "document", {
    ...one.record, body, envelope: { ...env, version: 2, reviews: [],
      status: "in-review" } });
  if (!w.ok) throw new Error(w.message);
}

const moves = async (r: M2aRig) => {
  const d = await docOf(r, "client-brief", 2);
  return { status: d?.record.envelope.status,
    by: d?.record.envelope.reviews.map((x) => x.by) ?? [] };
};

describe("a document that carries Arabic", () => {
  it("is reviewed by the Arabic editor, then signed off", async () => {
    const r = await m2aRig();
    await briefInReview(r, true);
    for (let i = 0; i < 4; i += 1) {
      await r.make().runClient({ client: CLIENT, period: PERIOD });
    }
    const m = await moves(r);
    expect(m.by).toContain("arabic-editor");
    expect(m.status).toBe("signed-off");
  }, 60_000);
  it("gets no editor step when it carries no Arabic", async () => {
    const r = await m2aRig();
    await briefInReview(r, false);
    for (let i = 0; i < 4; i += 1) {
      await r.make().runClient({ client: CLIENT, period: PERIOD });
    }
    const tasks = await r.ports.store.list(CLIENT, "task", (t) =>
      t.agent === "arabic-editor" && t.artifact === "client-brief");
    expect(tasks.ok && tasks.records.length).toBe(0);
    expect((await moves(r)).by).not.toContain("arabic-editor");
  }, 60_000);
  it("accepts the editor's review only where Arabic is carried",
    async () => {
      const no = await m2aRig();
      await briefInReview(no, false);
      const bad = await runFor(no, "arabic-editor", "review",
        "client-brief", 2);
      expect(said(await bad.host.call("review_record", { client: CLIENT,
        ref: REF, verdict: "agree" }) as never)).toMatch(/^move-refused/);
      const yes = await m2aRig();
      await briefInReview(yes, true);
      const ok = await runFor(yes, "arabic-editor", "review",
        "client-brief", 2);
      expect((await ok.host.call("review_record", { client: CLIENT,
        ref: REF, verdict: "agree" })).ok).toBe(true);
    });
  it("goes back to its maker when the editor asks for a change",
    async () => {
      const r = await m2aRig();
      await briefInReview(r, true);
      const ed = await runFor(r, "arabic-editor", "review",
        "client-brief", 2);
      await ed.host.call("review_record", { client: CLIENT, ref: REF,
        verdict: "change", note: "The Arabic name is misspelt." });
      const sg = await runFor(r, "account-manager", "sign-off",
        "client-brief", 2);
      const out = await sg.host.call("signoff_decide", { client: CLIENT,
        ref: REF, kind: "sign-off", decision: "return", openItems: [{
          item: "Correct the Arabic name.", owner: "account-manager" }] });
      expect(said(out as never)).toBe("");
      expect((await moves(r)).status).toBe("changes-requested");
    });
  it("needs the editor again on a new version that carries Arabic",
    async () => {
      const r = await m2aRig();
      await briefInReview(r, true);
      const one = await docOf(r, "client-brief", 2);
      await r.ports.store.create(CLIENT, "document", { ...one!.record,
        envelope: { ...one!.record.envelope, version: 3, reviews: [] } });
      const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
        PERIOD);
      if (!v.ok) throw new Error(v.message);
      const trig = await marketingTriggers(r.ports.store, v.view);
      const s = marketingStepsOf(v.view, trig);
      const mine = s.ok ? s.steps.filter((x) => x.kind === "review"
        && x.by === "arabic-editor" && x.artifact === "client-brief")
        : [];
      expect(mine.map((x) => x.version)).toEqual([3]);
    });
});
