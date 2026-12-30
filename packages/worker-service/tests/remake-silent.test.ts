// A maker that says nothing, or a refused key, is no answer and no try:
// the error goes on to the clock and the client's part stays as it was.
import { describe, expect, it } from "vitest";
import { accountFault, noAnswer }
  from "../../../tools/lib/seat-silence.mjs";
import { partAnswered } from "../src/social-remake";

const AT = "2026-12-30T08:00:00.000Z";

function rig(row: object, fault: Error) {
  const p = { id: "p1", form: "single", day: 1, standIn: true,
    status: "held", checkedAt: "2026-12-20T00:00:00.000Z",
    talkHeld: [{ matter: "part-missing/p1", alarm: "a1" }] };
  const closed: unknown[] = [];
  const c = { client: "demo-bakery", order: "o1", at: AT,
    rec: { pieces: [p] },
    p: { remake: async () => { throw fault; } },
    e: { host: { ports: { store: {
      get: async () => ({ ok: true, record: { subject: "s", ...row },
        version: 1 }),
      replace: async (...a: unknown[]) => (closed.push(a), { ok: true }),
    } } } } };
  const again = { plain: () => p, carry: async () => undefined };
  return { p, closed,
    run: () => partAnswered(c as never, p as never, again as never) };
}

const FAULTS = [["silence", noAnswer("no answer")],
  ["a refused key", accountFault("refused")],
  ["a held draft", Object.assign(new Error("held"), { held: true })]] as
  const;

describe.each(FAULTS)("a remade part and %s", (_name, fault) => {
  it("by itself: thrown on, nothing stamped", async () => {
    const t = rig({}, fault);
    await expect(t.run()).rejects.toBe(fault);
    expect(t.p.checkedAt).toBe("2026-12-20T00:00:00.000Z");
  });

  it("after goOn: thrown on, the row stays", async () => {
    const t = rig({ goOns: 1 }, fault);
    await expect(t.run()).rejects.toBe(fault);
    expect([t.closed.length, t.p.talkHeld.length]).toEqual([0, 1]);
  });
});
