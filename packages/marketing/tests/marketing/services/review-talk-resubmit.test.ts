// A returned document sent in again, as a draft first: it keeps its
// ledger, and the talks on its points still end.
import { change, changed } from "../change-parts";
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingTalkHold } from "../../../src/marketing/services/talks";
import {
  CLIENT, getDoc, m2aRig, runFor, said, storeDoc, submission,
} from "./m2a-kit";

const ART = "business-kit";
const ROW = MARKETING_ARTIFACTS.find((a) => a.id === ART)!;
const [WHO] = ROW.reviewers;
const SIGNER = MARKETING_ARTIFACTS.find((a) => a.id === ART)!
  .signOff!;
const ref = (v: number) => ({ artifact: ART, version: v });
const ASK = (a: unknown) => a as { ok: boolean; message: string };

async function rig() {
  const r = await m2aRig();
  const from = (submission(ART, 1, "draft").document.envelope as
    { builtFrom: { artifact: string }[] }).builtFrom;
  for (const b of from) {
    if ((await getDoc(r, b.artifact, 1)).ok) continue;
    const by = MARKETING_ARTIFACTS.find((a) => a.id === b.artifact)
      ?.signOff;
    await storeDoc(r, b.artifact, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
  await storeDoc(r, ART, 1, "in-review", { reviews: [] });
  return r;
}

describe("a returned document sent in again as a draft", () => {
  it("keeps its ledger, and its point talk ends", async () => {
    const r = await rig();
    const rev = await runFor(r, WHO!, "review", ART, 1);
    const point = { id: "p-b", kind: "blocking", section: "idea",
      ...change("p-b: what was found"), rule: "its checklist line",
      ground: "fact" };
    expect(said(ASK(await rev.host.call("review_record", {
      client: CLIENT, ref: ref(1), note: "Position.",
      touches: ["idea"], points: [point] })))).toBe("");
    const md = await runFor(r, SIGNER, "sign-off", ART, 1);
    expect(said(ASK(await md.host.call("signoff_decide", {
      client: CLIENT, ref: ref(1), kind: "sign-off", decision: "return",
      openItems: changed([{ item: "Answer it", owner: ROW.producer }]) }))))
      .toBe("");
    const send = async (v: number, as: "draft" | "for-review") => {
      const x = await runFor(r, ROW.producer, "submit", ART, v);
      return said(ASK(await x.host.call("artifact_submit", submission(
        ART, v + 1, as, CLIENT, false,
        ["p-b", "s1-1"].map((point) => ({ point, done: "Done." }))))));
    };
    expect(await send(1, "draft")).toBe("");
    expect(await send(2, "for-review")).toBe("");
    const v3 = await getDoc(r, ART, 3);
    expect(v3.ok && v3.record.envelope.ledger?.map((p) => p.id))
      .toContain("p-b");
    const again = await runFor(r, WHO!, "review", ART, 3);
    expect(said(ASK(await again.host.call("review_record", {
      client: CLIENT, ref: ref(3), note: "Position.",
      touches: ["idea"], points: [],
      closes: [{ point: "p-b", how: "fixed",
        words: "Seen in this version." }] })))).toBe("");
    for (const other of ROW.reviewers.slice(1)) {
      const x = await runFor(r, other, "review", ART, 3);
      expect(said(ASK(await x.host.call("review_record", {
        client: CLIENT, ref: ref(3), note: "Position.",
        touches: ["idea"], points: [] })))).toBe("");
    }
    const sign = await runFor(r, SIGNER, "sign-off", ART, 3);
    expect(said(ASK(await sign.host.call("signoff_decide", {
      client: CLIENT, ref: ref(3), kind: "sign-off", decision: "pass",
      openItems: [], closes: [{ point: "s1-1", how: "fixed",
        words: "Seen in this version." }] }))))
      .toBe("");
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
});
