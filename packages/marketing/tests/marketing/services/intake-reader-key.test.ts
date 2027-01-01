// A reviewer call that our key was refused for tells the team, whichever
// reading asked; one plain failure decides nothing and files no row yet.
import { describe, expect, it } from "vitest";
import { accountFault } from "../../../../../tools/lib/seat-silence.mjs";
import { marketingRecheck }
  from "../../../src/marketing/services/intake-recheck";
import { CLIENT } from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

const AT = "2026-12-07T09:00:00.000Z";
const st = { client: CLIENT, order: "o-1", service: "website", floor: {},
  turns: [], uploads: [], benchmarks: [], brief: {}, briefVersion: 1,
  status: "confirmed", confirmedAt: AT, startedAt: AT, ready: true,
  scenario: "new", study: null } as never;

async function rows(fault: Error) {
  const r = await t9Rig();
  const got = await marketingRecheck({ ports: r.ports,
    reviewer: async () => { throw fault; } } as never, st, AT);
  const alarms = await r.ports.store.list(CLIENT, "alarm");
  return { got, told: alarms.ok
    ? alarms.records.map((a) => a.record.figures) : [] };
}

describe("the recheck of a confirmed chat", () => {
  it("tells the team where our key was refused", async () => {
    const x = await rows(accountFault("no key"));
    expect(x.got).toEqual({ unread: 1 });
    expect(x.told.join()).toContain("our key or credit was refused");
  });
  it("files nothing for a plain failure", async () => {
    const x = await rows(new Error("broke"));
    expect(x).toEqual({ got: { unread: 1 }, told: [] });
  });
});
