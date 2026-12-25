// A stuck launch on the team's queue, decided by a seat (copy into
// packages/host-prod/tests to run). With no ANSWER it
// prints what the seat is asked; with ANSWER (the seat's words) it runs
// the sweep and prints what was done. No paid call.
import { memoryRecords, queuedMessages }
  from "@payroll/marketing-worker-service";
import { decideMatters } from "../../packages/host-prod/src/team-decide";
import { listQueue } from "../../packages/host-prod/src/team-queue";

const at = "2026-12-24T10:00:00.000Z", records = memoryRecords();
await records.put("senior-queue", "demo-cafe/launch/J1", {
  client: "demo-cafe", order: "J1", kind: "launch-stuck", at,
  status: "open", reasons: ["the host refused the upload three times: "
    + "connection timed out"] });
await decideMatters({ records, at,
  seat: async () => async (a) => {
    if (!process.env["ANSWER"]) {
      console.log(`SEAT ${a.seat}\n${a.system}\n\n${a.task}`);
      process.exit(0);
    }
    return { text: process.env["ANSWER"] };
  },
  retry: (c, j) => console.log(`retry asked for ${c} ${j}`) === undefined,
  host: { ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }) } } } as never,
  owner: async (c, about) => console.log("owner", c, about) });
console.log(JSON.stringify((await listQueue(records))[0], null, 1));
console.log(JSON.stringify(await queuedMessages(records), null, 1));
