// The scripted proof of FIX-ADS-DECISIONS ruling a (run with
// `vitest run tests/proof-fix-ads-decisions.test.ts`; the narrative is
// printed). Real order machine, run and close jobs; recorded platform
// doors (4uo): no real ad account is called.
import { describe, expect, it } from "vitest";
import { adsCloseJobs } from "../src/ads-close";
import { queuedMessages } from "../src/client-messages";
import { C, ORDER } from "./ads-kit";
import { day, running } from "./ads-decisions-kit";

const say = (s: string) => process.stdout.write(`${s}\n`);

describe("proof of a: an order closed while two campaigns are live", () => {
  it("pauses both, reads them a last time, tells the client", async () => {
    const r = await running();
    say(`approved total AED ${r.total}; meta and tiktok started`);
    r.t.spend = () => 40;
    say(`day 2 run: ${JSON.stringify(await r.run(day(1)))}`);
    r.calls.length = 0;
    r.t.spend = (_x, d) => d === "2026-12-03" ? 65 : 40;
    await r.close();
    say("the order is closed on 3 December (spend of that day: 65 each)");
    const ran = await adsCloseJobs(r.e, r.ports, C, day(2));
    say(`close job: ${JSON.stringify(ran)}`);
    say(`calls made: ${r.calls.join(", ")}`);
    const days = (await r.rs())!.days;
    say(`days kept for meta: ${JSON.stringify(days.meta)}`);
    const told = (await queuedMessages(r.records, C))
      .filter((m) => m.key === `ads/${ORDER}/closed`);
    say(`client told (${told.length}): ${told[0]?.en}`);
    say(`second pass: ${JSON.stringify(await adsCloseJobs(r.e, r.ports,
      C, day(2)))}`);
    expect(r.paused()).toHaveLength(2);
    expect(days.meta!["2026-12-03"]).toBe(65);
  });
});
