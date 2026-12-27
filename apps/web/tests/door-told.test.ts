// Owner's order, task 4: a door that fails reaches its agent, proved by
// the hook's own call over records.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { seatOf } from "@payroll/marketing-worker-service/step-seats";
import { DOOR_SEATS, doorSeat } from "../src/server/door-seats";
import { tellDoor } from "../src/server/door-told";

describe("a door that fails reaches its agent", () => {
  it.each(Object.keys(DOOR_SEATS))("%s", async (route) => {
    const records = memoryRecords();
    await tellDoor({ routePath: route }, async () => records);
    expect(await records.get("senior-queue", `host/door/${route}`))
      .toMatchObject({ seat: doorSeat(route), status: "open" });
  });

  it("takes a step's door from the step, not from a label", () => {
    expect(doorSeat("/ads-preview/[order]/[plan]"))
      .toBe(seatOf("ads", "creatives"));
    expect(doorSeat("/client/logo/[order]")).toBe(seatOf("logo", "pick"));
  });
});
