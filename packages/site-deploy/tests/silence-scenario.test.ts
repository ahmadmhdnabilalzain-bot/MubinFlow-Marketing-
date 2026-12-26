// LIVE SCENARIO of LEDGER 4rm on a fake clock: a paid website order, two
// rounds used, seven days of silence. One email asks what exactly the
// issue is and names the support page; running again sends nothing more;
// the delivery is never marked accepted. PROOF=1 files the run in
// docs/verification/w-s-silence-run.txt.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { C, DAY, ORDER, orderWorld } from "./order-kit";

it("4rm: seven days after the last round, one email, once", async () => {
  const log: string[] = [];
  const say = (s: string) => { log.push(s); };
  const w = await orderWorld(true);
  w.deps.orders!.supportLink = "https://www.mubinflow.ae/marketing/support";
  w.act();
  await w.round();
  await w.round();
  say("day 0: both rounds of changes are used; the client is silent");
  for (const d of [3, 6]) {
    w.jump(d === 3 ? 3 * DAY : 3 * DAY);
    await w.run();
    say(`day ${d}: scheduler ran; issue emails so far: `
      + w.channel.sent.filter((m) => m.id.includes("issue")).length);
  }
  w.jump(DAY + 1000);
  await w.run();
  await w.run();
  w.jump(DAY);
  await w.run();
  const mail = w.channel.sent.filter((m) => m.id.includes("issue"));
  say(`day 8: scheduler ran three times; issue emails: ${mail.length}`);
  for (const m of mail) {
    say(`to: ${m.to}  id: ${m.id}  subject: ${m.subject}`);
    say(`EN: ${m.en}`);
    say(`AR: ${m.ar}`);
  }
  const ap = await w.store.list(C, "job-approval");
  say(`approvals filed by the system: ${ap.ok ? ap.records.length : "?"}`);
  const q = w.records.get(`senior-queue|${C}/${ORDER}/issue`);
  say(`senior queue: ${q}`);
  expect(mail).toHaveLength(1);
  expect(ap.ok && ap.records).toEqual([]);
  // the filed run is rewritten only when asked (PROOF=1)
  if (process.env["PROOF"]) {
    writeFileSync(path.resolve(import.meta.dirname,
      "../../../docs/verification/w-s-silence-run.txt"), log.join("\n")
      + "\n");
  }
});
