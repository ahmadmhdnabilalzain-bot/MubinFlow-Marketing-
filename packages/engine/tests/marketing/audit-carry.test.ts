import { describe, expect, it } from "vitest";
import { MARKETING_NEVER } from "@payroll/contract";
import { marketingMayCarryOut } from "../../src/marketing/carry-out";
import type { MarketingCarryInput } from "../../src/marketing/carry-out";
import { marketingDue } from "../../src/marketing/due";
import { action, classBy, request, uid } from "./outward-kit";

// Silence stands for the client's release only: it never answers a
// raised flag, a platform hold or an attention hold.
const c = classBy((x) => x.kind === "public" && x.person === "client"
  && x.level1 === "person");
const clientFlag = MARKETING_NEVER.find((n) => n.person === "client")!.id;

function held(facts: object = {}, over: object = {}): MarketingCarryInput {
  const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
    item: _i, arabic: _r, amount: _m, ...rest } =
    request(c, { level: 1, ...facts });
  const silent = { allowedBy: { by: "silence-rule",
    setting: "silenceApprovesAfterHours", hours: 48 } };
  return { action: action(c, { ...silent, ...over }), facts: rest,
    flags: [], releases: [] };
}
const code = (i: MarketingCarryInput) => {
  const r = marketingMayCarryOut(i);
  return r.ok ? r.via : r.code;
};

describe("a post allowed by the client's silence", () => {
  it("goes out when only the client's release is missing", () => {
    expect(code(held())).toBe("silence");
    expect(code(held({}, { carriesArabic: true }))).toBe("silence");
  });
  it("waits while a flag is raised", () => {
    const i = held();
    i.flags = [{ id: clientFlag, raisedAt: "2026-12-20T08:00:00Z" }];
    expect(code(i)).toBe("no-release");
  });
  it("waits while the viewer's attention hold stands", () => {
    expect(code(held({ attentionHold: true }))).toBe("no-release");
    expect(code(held({ attentionHold: true }, { carriesArabic: true })))
      .toBe("no-release");
  });
  it("waits while the platform asks the holder to confirm", () => {
    expect(code(held({ holds: ["instagram"] }))).toBe("no-release");
  });
});

describe("a standing record of another client", () => {
  it("does not let an action go", () => {
    const st = classBy((x) => x.kind === "public" && x.level2 === "standing"
      && !/reply|moderate/.test(x.id));
    const a = action(st, { allowedBy: { by: "standing", record: uid(7) } });
    const r = marketingDue({ now: "2026-12-20T10:00:00Z",
      today: "2026-12-20", actions: [a], lastServed: [], shared: [],
      records: [{ id: uid(7), client: "another-client" }],
      connections: [{ client: a.client, platform: "instagram",
        state: "linked" }],
      daily: [{ client: a.client, platform: "instagram", limit: 9,
        doneToday: 0 }] });
    expect(r.ok ? r.held.map((h) => h.code) : r).toEqual(["record-limit"]);
  });
});
