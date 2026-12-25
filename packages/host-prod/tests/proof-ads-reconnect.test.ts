// The live scenario of a reconnect and of a create with no clear answer,
// over the real doors, run job and platform ports, with stand-in
// platforms. Its printed text is filed in
// docs/verification/fix-ads-stop.txt.
import { expect, it } from "vitest";
import {
  adsRunJobs, openAdsOrder,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { CLIENT } from "./kit";
import { chosen, script, seen, signIn } from "./threads-google-kit";

const out: string[] = [];
const say = (l: string) => out.push(l);
const sent = (part: string) => seen.filter((x) =>
  x.url.endsWith(":mutate") && x.body.includes(part)).length;

async function reconnect() {
  const g = await chosen();
  const made = await g.build();
  if (!made.ok) throw new Error(made.why);
  await g.held(made);
  await g.start(made);
  const rec = pgRecords(g.h.db, g.h.time.iso), env = g.doors.env();
  await openAdsOrder(env, { client: CLIENT, order: "o1",
    at: g.h.time.iso(), event: { id: "pay-1" } }, false);
  await rec.put("ads-switch", `${CLIENT}/o1/9`, { client: CLIENT,
    order: "o1", platform: "google", built: made.built, holds: {},
    observed: "live", ran: g.h.time.iso(), approval: { plan: "p",
      totalAed: 3000, by: "o", at: g.h.time.iso(),
      how: "client-signed-in" } });
  script.status = "ENABLED";
  const day = async () => {
    g.time.add(86_400_000);
    await adsRunJobs(env, { ...g.doors.ports, maySpend: async () =>
      ({ ok: true as const }) }, CLIENT, g.h.time.iso());
  };
  seen.length = 0;
  const off = await g.h.ports.connector.unlink(g.h.capabilities.link,
    CLIENT, "google-ads");
  say(`client: disconnects Google Ads -> ${off.ok ? "done" : "refused"}; `
    + `pauses sent ${sent("\"status\":\"PAUSED\"")}`);
  script.status = "PAUSED";
  await day();
  say(`daily run while disconnected: starts sent `
    + sent("\"status\":\"ENABLED\""));
  await (await signIn(g.h, "google-ads")).done();
  seen.length = 0;
  await day();
  say(`client: connects again; daily run: starts sent `
    + sent("\"status\":\"ENABLED\""));
}

async function unclear() {
  const g = await chosen();
  seen.length = 0;
  script.lost = "made";
  const first = await g.build();
  say(`build, the answer is lost -> ${first.ok ? "built" : "not built"}; `
    + `creates sent ${sent("campaignBudget")}`);
  script.lost = "";
  const next = await g.build();
  say(`build again -> ${next.ok ? `takes campaign ${next.built.campaignId}, `
    + next.built.status : "not built"}; creates sent `
    + sent("campaignBudget"));
}

it("reconnects and searches after a lost answer", async () => {
  say("D. Google Ads disconnected, then connected again");
  await reconnect();
  say("E. A Google create with no clear answer");
  await unclear();
  console.log(out.join("\n"));
  expect(out).toContain(
    "client: connects again; daily run: starts sent 1");
  expect(out.at(-1)).toContain("creates sent 1");
});
