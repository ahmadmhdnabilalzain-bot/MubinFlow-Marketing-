// On a day with other work the alarm's step is in the walk's list and in
// the tick's: it is still one task.
import { expect, it } from "vitest";
import { pilotHost } from "../src/pilot-host";
import { memoryRecords } from "../src/records";
import { createService } from "../src/service";
import { addClient, movingClock, open } from "./kit";

const C = "demo-bakery";

it.each([["account-manager", false], ["operations-manager", true]])(
  "starts the alarm's step of the %s once", async (by, escalated) => {
    const p = await open({ clock: movingClock("2026-12-08T04:00:00Z")
      .clock });
    await addClient(p, C);
    const at = "2026-12-07T07:30:00.000Z";
    const filed = await p.ports.store.create(C, "alarm", { client: C,
      kind: "week-behind", subject: "instagram/Reach/2026-W48",
      raisedAt: at, answerBy: "2026-12-09T07:30:00.000Z",
      ...(escalated ? { escalatedAt: at } : {}), figures: "Reach is low.",
      clientWords: "Reach is low.", owner: "account-manager" } as never);
    expect(filed.ok).toBe(true);
    const s = createService({ host: pilotHost(p),
      records: memoryRecords() });
    for (let n = 0; n < 4; n += 1) await s.tick();
    const l = await p.ports.store.list(C, "task", (t) =>
      t.artifact === "escalation" && t.agent === by
      && t.key?.startsWith("alarm-week-behind") === true);
    expect(l.ok && l.records).toHaveLength(1);
  }, 120_000);
