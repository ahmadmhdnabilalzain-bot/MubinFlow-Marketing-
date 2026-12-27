// The host's own road for a held row, over the media rig's order: the
// job-rows pass raises its alarm, a person answers "go on", and the next
// pass carries it. Run by media.sh with ROAD=host, in a throwaway tree.
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { expect, it } from "vitest";
import { jobRowsStep } from "../src/job-rows-step";
import { freshDb, hand, host } from "./kit";

it("answers go-on on every held row of the order", async () => {
  process.env["MF_JOBS_ROOT"] = process.env["RIG_ROOT"]!;
  const h = await host(await freshDb(), { now: hand() });
  const step = jobRowsStep(h);
  await step.run();
  const all = await h.ports.store.operatorViewClientIds();
  let answered = 0;
  for (const c of ["us", ...all.ok ? all.clients : []]) {
    const got = await h.ports.store.list(c, "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    for (const { record } of got.ok ? got.records : []) {
      const said = await marketingAnswerAlarm(h.ports.store, c,
        "talk-held", record.subject, h.time.iso(), "account-manager",
        { kind: "action", words: "Go on.", goOn: true });
      console.log(`host road: ${record.subject} answered ${said.ok}`);
      answered += 1;
    }
  }
  await step.run();
  expect(answered).toBeGreaterThan(0);
});
