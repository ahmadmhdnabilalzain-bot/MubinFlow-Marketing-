import { expect, it } from "vitest";
import { createService } from "../src/service";
import { memoryRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { addClient, fakeJobs, open, tracker } from "./kit";

it("4qz: each tick hands every client to the timed work, and a "
  + "failure in it does not stop the tick", async () => {
  const t = tracker();
  const p = await open({ session: t.session });
  for (const c of ["demo-bakery", "demo-florist"]) await addClient(p, c);
  const seen: string[] = [], logs: string[] = [];
  const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
    records: memoryRecords(), log: (l) => logs.push(l),
    timed: async (c) => { seen.push(c);
      if (c === "demo-bakery") throw new Error("mail down"); } });
  await s.tick();
  expect([...seen].sort()).toEqual(["demo-bakery", "demo-florist"]);
  expect(logs.join(" ")).toContain("mail down");
  await p.close();
}, 240_000);
