// The live scenario of an approval bound to the ad the page showed, over
// the real door, preview records and order machine, with a stand-in
// writer and platforms. Its printed text is filed in
// docs/verification/fix-ads-stop.txt.
import { signingMaker } from
  "../../worker-service/tests/ads-sign-kit";
import { expect, it } from "vitest";
import {
  ADS_ORDER_STATE, adsPreviewOver, type AdsState,
} from "@payroll/marketing-worker-service";
import { at, C, ORDER, own, rig } from
  "../../worker-service/tests/ads-kit";
import { actOver, viewOver } from "../src/ads-doors";

const out: string[] = [];
const say = (l: string) => out.push(l);

it("approve, change asked, early approval, new words, launch", async () => {
  const r = rig();
  let clock = at(0), writer = false;
  r.ports.preview = adsPreviewOver(r.e as never, signingMaker(r.records,
    async (_c, _o, plan, ch) => {
    if (ch && !writer) throw new Error("the writer is busy");
    return plan.platforms.map((p) => ({ id: `cr-${p.platform}`,
      platform: p.platform, text: ch
        ? { en: "Warm bread today", ar: "خبز دافئ اليوم" }
        : { en: "Fresh bread", ar: "خبز طازج" } }));
  }), () => clock);
  r.st.linked = [own("meta"), own("tiktok")];
  const rec = r.records as never;
  const tick = async (h: number) => { clock = at(h); await r.tick(clock); };
  const view = async () => (await viewOver(rec, C, ORDER,
    `${ORDER}-plan1`))!;
  const ad = async (id: string) => (await view()).creatives
    .find((c) => c.id === id)!;
  const act = async (what: string, a: object, h: number) => {
    const done = await actOver(rec, at(h), { client: C, name: "Noor" },
      ORDER, a as never);
    say(`client: ${what} -> ${done.ok ? "taken" : `refused (${done.why})`}`);
  };
  const now = async () => {
    const c = await ad("cr-meta");
    const s = (await r.records.get<AdsState>(ADS_ORDER_STATE,
      `${C}/${ORDER}`))!;
    say(`   meta ad "${c.text.en}": ${c.status}${c.changing
      ? ", being changed" : ""}; step ${s.step}; starts ${r.log.filter((x) =>
      x.startsWith("start:")).join(" ") || "none"}`);
  };
  await r.pay();
  await tick(0);
  const old = (await ad("cr-meta")).mark;
  const tiktok = (await ad("cr-tiktok")).mark;
  await act("approves the TikTok ad", { kind: "approve-creative",
    creative: "cr-tiktok", shown: tiktok }, 1);
  await act("asks for a change to the Meta ad", { kind: "revise",
    creative: "cr-meta", note: "say it is warm" }, 2);
  await act("approves the Meta ad on the page still open", {
    kind: "approve-creative", creative: "cr-meta", shown: old }, 2);
  await now();
  await tick(3);
  await act("approves it again while it is being rewritten", {
    kind: "approve-creative", creative: "cr-meta", shown: old }, 3);
  await tick(4);
  await now();
  writer = true;
  await tick(5);
  await now();
  await act("taps approve on the old page", { kind: "approve-creative",
    creative: "cr-meta", shown: old }, 6);
  await act("approves the new version", { kind: "approve-creative",
    creative: "cr-meta", shown: (await ad("cr-meta")).mark }, 7);
  await tick(8);
  await act("approves the budget", { kind: "approve-money",
    plan: `${ORDER}-plan1`, totalAed: (await view()).plan.totalAed }, 9);
  await tick(10);
  await now();
  console.log(out.join("\n"));
  expect(out.filter((x) => x.includes("refused"))).toHaveLength(3);
  expect(r.log.filter((x) => x.startsWith("start:")))
    .toEqual(["start:meta", "start:tiktok"]);
});
