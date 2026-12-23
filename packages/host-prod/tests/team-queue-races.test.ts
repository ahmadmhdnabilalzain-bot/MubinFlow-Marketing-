// A page read before a matter changed neither closes the newer filing
// nor takes it from a colleague.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { finishItem, takeItem, TEAM_QUEUE, TEAM_WORK }
  from "../src/team-queue";

const who = { id: "a", name: "Amal" };
const b = { id: "b", name: "Badr" };
const old = "2026-12-23T08:00:00.000Z", newer = "2026-12-23T09:00:00.000Z";
const filed = (at: string) => ({ client: "cafe", kind: "triage", at });

describe("the queue, from a page that is out of date", () => {
  it("does not close a newer filing unread", async () => {
    const r = memoryRecords();
    await r.put(TEAM_QUEUE, "m", filed(newer));
    expect(await finishItem(r, "m", who, "done", "t", old))
      .toEqual({ ok: false, code: "changed" });
    expect(await r.get(TEAM_WORK, "m")).toBeUndefined();
  });
  it("keeps a colleague's claim against a late write, either order",
    async () => {
      for (const lateFirst of [true, false]) {
        const r = memoryRecords();
        await r.put(TEAM_QUEUE, "m", filed(newer));
        // the late writer still holds the older filing it read
        let stale = true;
        const late = { ...r, get: (async (area: string, key: string) => {
          if (area !== TEAM_QUEUE || !stale) return r.get(area, key);
          stale = false;
          return filed(old);
        }) as typeof r.get };
        const first = () => takeItem(late, "m", who, "t");
        const second = () => takeItem(r, "m", b, "t");
        if (lateFirst) {
          await first();
          await second();
        } else {
          await second();
          expect(await first()).toEqual({ ok: false, code: "changed" });
        }
        expect(await r.get(TEAM_WORK, "m"))
          .toMatchObject({ of: newer, takenBy: { id: "b" } });
      }
    });
});
