// Live run (LEDGER 4kg) of the scheduling and campaigns order on fakes:
// a made-up Dubai bakery links its own accounts, approves one piece and
// leaves one to the 48-hour silence, sees both posted to its own
// account, approves a campaign budget, is warned and stopped at the
// approved total, and gets the period's report. The fake Zernio records
// every call; no real account is touched, no model is called, cost 0.
// Run from packages/worker-service:
//   node --import tsx ../../lab/w-j-campaigns/live-run.ts
import { writeFileSync } from "node:fs";
import type { LinkedAccount } from "@payroll/marketing-connect-zernio";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import { ACCOUNTS, PLAN, piece, rig }
  from "../../packages/worker-service/tests/schedule-kit";

const out: string[] = [];
const say = (s = "") => { out.push(s); console.log(s); };
const accounts: LinkedAccount[] = [];
const R = rig({ accounts, pieces: [piece({ id: "reel-1" }),
  piece({ id: "post-2", fingerprint: "f2" })] });
R.fake.totals.set("2026-11-01", { posts: 0, reach: 800, impressions: 0,
  engagements: 0, clicks: 0, followers: 24 });
R.fake.totals.set("2026-12-01", { posts: 6, reach: 1200, impressions: 0,
  engagements: 85, clicks: 9, followers: 30 });
const t = async (at: string, what: string) => {
  const ran = await R.tick(at);
  say(`${at}  ${what}\n   -> ${ran.map((x) => `${x.slot}:${x.state}`)
    .join(", ")}; units waiting in the queue: ${R.queue.length}`);
};

say("LIVE RUN on fakes: scheduling and campaigns order (cost USD 0)");
await t("2026-12-20T08:00:00Z", "nothing linked yet: the client is asked");
accounts.push(...ACCOUNTS);
say("   (the client links Instagram and a Meta ad account)");
await t("2026-12-20T08:30:00Z", "accounts found, calendar made");
R.state.pieces[0] = piece({ id: "reel-1", approval: {
  how: "client-signed-in", at: "2026-12-20T12:00:00Z", fingerprint: "f1" } });
await t("2026-12-20T12:30:00Z", "client signs in and approves reel-1");
say(`   queue runs: ${(await R.drain("2026-12-20T12:31:00Z")).join(", ")}`);
await t("2026-12-21T09:00:00Z", "24 hours: post-2 gets one reminder");
await t("2026-12-22T08:30:00Z", "48 hours: silence approves post-2");
say(`   queue runs: ${(await R.drain("2026-12-22T08:31:00Z")).join(", ")}`);
say(`   silence approvals: ${R.approvedSilence.join(", ")}`);
R.state.approval = { campaignId: PLAN.id, adAccountId: "ad1", dailyAed: 50,
  totalAed: 200, by: "Mariam", at: "2026-12-22T09:00:00Z",
  how: "client-signed-in" };
await t("2026-12-22T09:05:00Z", "client approves AED 50 x 4 days = 200");
const camp = R.fake.campaigns.get("camp-1")!;
camp.spent = 170;
await t("2026-12-24T09:00:00Z", "spend 170 of 200: the client is warned");
camp.spent = 200;
await t("2026-12-25T09:00:00Z", "spend 200 of 200: the campaign is paused");
say(`   campaign paused at the fake: ${camp.paused}`);
await t("2027-01-03T06:00:00Z", "period end + 48 hours: the report");
say();
say("What the fake Zernio saw:");
const sent = R.fake.calls.filter((c) => c.method === "POST"
  && c.url.includes("/posts"));
for (const c of sent) {
  const b = c.body as { platforms: { accountId: string }[];
    scheduledFor: string };
  say(`   POST /posts -> account ${b.platforms[0]!.accountId} at `
    + b.scheduledFor);
}
say(`   posts sent: ${sent.length}; distinct posts kept: ${R.fake.posts.size}`);
say(`   any call naming an account of ours: ${JSON.stringify(R.fake.calls)
  .includes("ours1")}`);
say();
say("Messages queued for the client:");
for (const m of await queuedMessages(R.records)) {
  say(`   [${m.key}]\n      EN: ${m.en}\n      AR: ${m.ar}`);
}
writeFileSync(new URL("./live-run.txt", import.meta.url), `${out.join("\n")}\n`);
