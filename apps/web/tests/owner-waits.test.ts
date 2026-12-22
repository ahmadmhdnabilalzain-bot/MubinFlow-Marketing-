import { describe, expect, it } from "vitest";
import { orders } from "../src/owner/build-core";
import { emptyFacts } from "../src/owner/facts";

// The team's orders screen says who each website order waits for.
const AT = "2026-12-22T00:00:00.000Z";

describe("orders waiting", () => {
  it("shows the order, the step, who is waited for, why and since",
    () => {
      const d = orders({ ...emptyFacts(AT), waits: [{ client: "c-1",
        order: "C-0001-J001", step: "ready-to-judge", who: "owner",
        why: "judging is held by the owner (4oj)", since: AT }] });
      const t = d.tables.find((x) => x.id === "waits")!;
      expect(t.columns.map((c) => c.key)).toEqual(["client", "id", "step",
        "who", "why", "at"]);
      expect(t.rows[0]).toEqual(["c-1", "C-0001-J001", "ready-to-judge",
        { en: "With the owner", ar: "عند المالك" },
        "judging is held by the owner (4oj)", AT]);
    });
});
