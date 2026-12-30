// A set whose person was replaced does not go to the client while its
// row is open: "remake" makes the named posts again, once; "go-on" (two
// people are meant) sends the set as it is.
import { describe, expect, it } from "vitest";
import { rig, stub } from "./social-order-kit";
import { alarms } from "./social-alarm-kit";

const row = { order: "o1", matter: "set-face/p2", why: "two faces",
    to: "account-manager" as const,
  at: "2026-12-21T08:00:00Z" };

describe("a set with two faces", () => {
  it.each([["remake", 2], ["go-on", 1]] as const)(
    "waits, then \"%s\": p2 judged %i times", async (reply, times) => {
      const s = stub({}, { count: 3 });
      const asked: string[] = [];
      let open = true;
      s.ports.senior = async (_c, _o, p) => {
        asked.push(p.id);
        return p.id === "p1" && open ? { ok: false, held: true,
          reasons: [row.why], rows: [row] } : { ok: true };
      };
      s.ports.release = async () => { open = false; };
      const r = rig(s);
      const a = alarms(r);
      for (let n = 0; n < 3; n++) { await r.tick(); r.hours(30); }
      expect(await r.keys()).not.toContain("month/preview");
      expect(a.open()).toBe(1);
      a.said.do = reply;
      for (let n = 0; n < 3; n++) { await r.tick(); r.hours(1); }
      expect(await r.keys()).toContain("month/preview");
      expect(asked.filter((x) => x === "p2")).toHaveLength(times);
      expect(a.open()).toBe(0);
    });
});
