// The acts a seat may take each do the thing itself (LEDGER 4er).
import { memoryRecords, ORDER_READ_BACK }
  from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { teamFixes } from "../src/team-fixes";

const m = { client: "cafe", kind: "x", at: "t" };

describe("a seat's acts", () => {
  it("asks for the read-back page again", async () => {
    const records = memoryRecords();
    await records.put(ORDER_READ_BACK, "cafe/o1",
      { status: "held", askedFor: "abc" });
    const f = teamFixes({ records, rejoin: async () => {} });
    await f["read-back-waiting"]!.run(m, "cafe/read-back/o1");
    expect(await records.get(ORDER_READ_BACK, "cafe/o1"))
      .toEqual({ status: "held" });
  });
  it("joins again for the client of the matter", async () => {
    const joined: string[] = [];
    const f = teamFixes({ records: memoryRecords(),
      rejoin: async (c) => void joined.push(c) });
    await f["maker-paused"]!.run(m, "cafe/maker/logo");
    expect(joined).toEqual(["cafe"]);
  });
  it("offers a restart only where the host set a command", async () => {
    const records = memoryRecords(), rejoin = async () => {};
    expect(teamFixes({ records, rejoin })["service-silent"])
      .toBeUndefined();
    const f = teamFixes({ records, rejoin, restart: "exit 3" });
    await expect(f["service-silent"]!.run(m, "k")).rejects.toThrow();
  });
});
