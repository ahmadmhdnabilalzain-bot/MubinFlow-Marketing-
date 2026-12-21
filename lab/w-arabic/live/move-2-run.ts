// W-ARABIC-MOVE n=2, live run: the client lines of the four groups,
// built by the real functions from the gated store, in a realistic
// case each. Run: node --import tsx lab/w-arabic/live/move-2-run.ts
import {
  adviceWords,
} from
  "../../../packages/worker-service/src/ads-preflight";
import {
  alertWords,
} from
  "../../../packages/worker-service/src/ads-crisis";
import {
  catalogueReady,
} from
  "../../../packages/worker-service/src/ads-commerce";
import {
  closedWords,
} from
  "../../../packages/worker-service/src/ads-close";
import {
  digestWords,
} from
  "../../../packages/worker-service/src/ads-listen";
import {
  launched, linkAccounts, moneyAsk,
} from
  "../../../packages/worker-service/src/ads-order-texts";
import {
  logoKitReadme,
} from
  "../../../packages/worker-service/src/logo-readme";
import {
  pausedWords, warningWords,
} from
  "../../../packages/worker-service/src/ads-run";
import {
  roiReport,
} from
  "../../../packages/worker-service/src/social-report-roi";
import {
  reportWords,
} from
  "../../../packages/worker-service/src/ads-report";
import {
  marketingManagementLine,
} from
  "../../../packages/marketing/src/marketing/services/support-answer";
import {
  FINISH_CONTROLS,
} from
  "../../../packages/finish-editor/src/controls";

const show = (what: string, w: { en: string; ar: string }) =>
  console.log(`\n## ${what}\nEN: ${w.en}\nAR: ${w.ar}`);

show("ads order: money ask", moneyAsk(3000, 120));
show("ads order: link accounts", linkAccounts(["Facebook", "TikTok"]));
show("ads order: launched", launched(3000));
show("ads: 80 per cent warning", warningWords(2400, 3000));
show("ads: pause at the total (next day)", pausedWords("tiktok",
  "next-day", 1500, { days: 30, totalAed: 1500 } as never));
show("ads: closed order", closedWords());
show("ads: catalogue ready", catalogueReady(24, 3, 1500, 3000));
show("ads: comment alarm, major and sensitive", alertWords("meta", 3,
  true));
show("ads: preflight advice", adviceWords({ creatives: [
  { held: true, place: 2 }] } as never));
show("ads: weekly listening digest", digestWords({ from: "2026-12-14",
  to: "2026-12-20", own: "Dunes Cafe", counted: 42, reposts: 3,
  dropped: 1, mix: { en: 30, ar: 12 }, voice: { ok: true, reasons: [],
    rows: [{ brand: "Dunes Cafe", share: { value: 0.55, base: { n: 42 } } },
      { brand: "Oasis Bites", share: { value: 0.45, base: { n: 42 } } }] },
  move: { points: 7, verdict: "moved" }, feeling: { mode: "split",
    split: { positive: 20, negative: 4, neutral: 18 } }, madeAt: "x",
  client: "c", order: "o" } as never));
show("ads: month report", reportWords({ client: "c", order: "o",
  from: "2026-11-21", to: "2026-12-20", before: { from: "a", to: "b" },
  rows: [{ platform: "meta", before: { reach: 9000, clicks: 300,
    results: 20 }, now: { reach: 12000, clicks: 420, results: 31,
    spendAed: 1100 }, change: { reach: 33, clicks: 40, results: 55 } }],
  spentAed: 1100, approvedAed: 3000, pausedAt: [], madeAt: "x" } as never));
show("social: results report", roiReport({ from: "2026-12-01",
  to: "2026-12-30" } as never, { posts: 12, reach: 900, clicks: 7,
  engagements: 40 } as never, { reach: null } as never, {}));
show("support: management line, 3 days", marketingManagementLine(3));
console.log("\n## finish controls");
for (const c of FINISH_CONTROLS) console.log(`${c.key}: ${c.en} | ${c.ar}`);
console.log("\n## logo kit README\n" + logoKitReadme());
