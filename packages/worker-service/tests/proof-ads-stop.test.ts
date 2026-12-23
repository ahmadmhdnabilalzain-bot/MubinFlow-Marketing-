// The live scenario of the stop rules over the real order code, with
// stand-in platforms that keep state and remember keys. Its printed text
// is filed in docs/verification/fix-ads-stop.txt.
import { expect, it } from "vitest";
import { adsCloseJobs } from "../src/ads-close";
import { ORDERS } from "../src/ads-core";
import { adsReportJobs, REPORT, reportWords, type MonthReport }
  from "../src/ads-report";
import { adsRunJobs } from "../src/ads-run";
import { TEAM_MATTERS } from "../src/team-matter";
import { at, C, ORDER } from "./ads-kit";
import { approved, world, type World } from "./ads-switch-kit";

const out: string[] = [];
const say = (l: string) => out.push(l);
const states = (w: World) => [...w.state].map(([k, v]) => `${k} ${v}`)
  .join(", ");
let told = new Set<string>();
async function news(w: World, what: string) {
  say(`-- ${what}`);
  say(`   platforms: ${states(w)}`);
  for (const m of await w.msgs()) {
    if (!told.has(m.en)) say(`   client: ${m.en}`);
    told.add(m.en);
  }
}
const team = async (w: World) => {
  for (const m of await w.records.list<{ reasons: string[];
    status: string }>(TEAM_MATTERS)) {
    say(`   team (${m.value.status}): ${m.value.reasons.join(" ")}`);
  }
};
const both = ["meta", "tiktok"] as ("meta" | "tiktok")[];
async function started() {
  told = new Set();
  const w = world(both);
  await approved(w, both);
  await w.tick(at(4));
  const starts: string[] = [];
  for (const x of both) {
    const writer = w.ports.writers[x]!, real = writer.start;
    writer.start = async (...a) => { starts.push(x);
      return real.apply(writer, a); };
  }
  return { w, starts };
}

it("start, a pause outside, full term, one platform unread", async () => {
  say("A. Two platforms");
  const { w, starts } = await started();
  await news(w, "started on the client's approval");
  w.state.set("tiktok-c1", "paused");
  for (let d = 1; d <= 3; d += 1) {
    await adsRunJobs(w.e, w.ports, C, at(24 * d + 4), true);
  }
  await news(w, "client pauses TikTok in their account; three daily runs");
  await team(w);
  w.state.set("meta-c1", "ended");
  w.state.set("tiktok-c1", "ended");
  for (let d = 31; d <= 33; d += 1) {
    await adsRunJobs(w.e, w.ports, C, at(24 * d + 4), true);
  }
  await news(w, "both campaigns read ended; three daily runs");
  say(`   starts asked after the launch: ${starts.length}`);
  expect(starts).toEqual([]);
  w.ports.run.totals = async (_c, _o, x) => {
    if (x === "tiktok") throw new Error("not read");
    return { spendAed: 5900, clicks: 420, results: 31 };
  };
  for (let d = 40; d <= 42; d += 1) {
    await adsReportJobs(w.e, w.ports, C, at(24 * d));
  }
  const rep = (await w.records.get<MonthReport>(REPORT, `${C}/${ORDER}`))!;
  say("-- the month's report, TikTok unread at three tries");
  say(`   client: ${reportWords(rep).en}`);
  expect(reportWords(rep).en).not.toMatch(/AED 0\b/);
});

it("a pause asked, refused at the first try", async () => {
  say("B. The client ends the order; the first pause fails");
  const { w, starts } = await started();
  await news(w, "started");
  const real = w.ports.run.pause, failed = new Set<string>();
  const keys: string[] = [];
  let tries = 0;
  w.ports.run.pause = async (c, o, x, id, intent) => {
    if (x === "meta") {
      tries += 1;
      keys.push(intent!.slice(0, 8));
      if (tries === 1) failed.add(intent!);
      // remembered: the same key is answered with the same failure
      if (failed.has(intent!)) throw new Error("the campaign was not paused");
    }
    return real(c, o, x, id, intent);
  };
  delete w.ports.run.status;
  await w.records.put(ORDERS, `${C}/${ORDER}`, { ...await w.records
    .get<object>(ORDERS, `${C}/${ORDER}`), closed: true });
  await adsCloseJobs(w.e, w.ports, C, at(30));
  await news(w, "first pass after the order is closed");
  await team(w);
  await adsCloseJobs(w.e, w.ports, C, at(31));
  await news(w, "next pass");
  await team(w);
  say(`   Meta pause keys: ${keys.join(", ")}`);
  await adsRunJobs(w.e, w.ports, C, at(52), true);
  say(`   starts asked after the launch: ${starts.length}`);
  expect([...w.state.values()]).toEqual(["paused", "paused"]);
  expect(starts).toEqual([]);
  console.log(out.join("\n"));
});
