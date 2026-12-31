// Every door that gathers what a ruler sees, in both states: a client
// who wrote nothing is ruled and said to have written nothing; words or
// a brief that cannot be read refuse, raise one alarm, and are read
// again by themselves.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import { marketingGateSeen } from
  "../../../src/marketing/services/gate-seen";
import { marketingIntakeAsked, marketingIntakeJudged } from
  "../../../src/marketing";
import { marketingJobSeen } from
  "../../../src/marketing/services/talk-seen";

const NOTHING = "The client has written nothing in the chat; their "
  + "answers stand in the brief.";
const brief = { jobNumber: "J1", body: { goal: "walk-ins" }, envelope: {
  artifact: "client-brief", version: 1, status: "signed-off",
  clientApproval: {} } };

/** A store where no chat was ever written; `down` kinds cannot be read. */
function world(down: Set<string>) {
  const rows: Record<string, any[]> = { job: [{ number: "J1" }],
    document: [brief], alarm: [], consult: [],
    post: [{ id: "p1", words: "Come in.", builtFrom: [] }],
    action: [{ id: "a1", jobNumber: "J1",
      payload: { type: "post", ref: "p1" } }] };
  const of = (kind: string) => rows[kind] ??= [];
  const keyOf = (x: any) => x.id ?? `${x.kind}/${x.subject}`;
  const store: any = {
    get: async (_c: string, kind: string, id: string) => {
      const record = of(kind).find((x) => keyOf(x) === id);
      return record ? { ok: true, record, version: 1 }
        : { ok: false, code: "not-found", message: "none" };
    },
    list: async (_c: string, kind: string, keep?: (x: any) => boolean) =>
      down.has(kind) ? { ok: false, message: `${kind} is down` }
        : { ok: true, records: of(kind).filter((x) => !keep || keep(x))
          .map((record) => ({ record, version: 1 })) },
    create: async (_c: string, kind: string, rec: any) => {
      if (of(kind).some((x) => keyOf(x) === keyOf(rec))) {
        return { ok: false, code: "exists", message: "exists" };
      }
      of(kind).push(rec);
      return { ok: true };
    },
    replace: async (_c: string, kind: string, rec: any) => {
      rows[kind] = of(kind).map((x) => keyOf(x) === keyOf(rec) ? rec : x);
      return { ok: true };
    },
    transaction: async (_c: string, run: (tx: unknown) => unknown) =>
      run(store),
  };
  const alarms = () => of("alarm").map((a) => a.figures);
  return { store: store as never, alarms };
}

/** Each door, giving the text its ruler is shown. */
const DOORS: Record<string, (s: never) => Promise<string>> = {
  gate: async (s) => Object.values(await marketingGateSeen(s,
    "demo", "a1")).join("\n"),
  "search and ads": async (s) => Object.values(await marketingJobSeen(s,
    "demo", "J1", "the work")).join("\n"),
  intake: async (s) => {
    let shown = "";
    const c = { client: "demo", order: "o-1",
      at: "2026-12-05T08:00:00.000Z" };
    const ruler = pointedSeats({
      have: async () => ({ confirmed: true, words: "Yes." }),
      rule: async (_t: unknown, seen: object) => {
        shown = Object.values(seen).join("\n");
        return { enough: true, words: "Go on." };
      } });
    for (let n = 1; n <= 4; n += 1) {
      await marketingIntakeAsked(s, { work: 1, ...c, words: `v${n}` });
      await marketingIntakeJudged(s, { work: 1, ...c, enough: false,
        words: "No goal.", gaps: ["no goal"], draft: "goal: walk-ins" },
      ruler as never);
    }
    return shown;
  },
};

/** A talk's ruler is told the client wrote nothing; the search and ads
 * door refuses, with one row for the account manager. */
async function silentClient(door: string, w: ReturnType<typeof world>) {
  if (door !== "search and ads") {
    expect(await DOORS[door]!(w.store)).toContain(NOTHING);
    return 0;
  }
  await expect(DOORS[door]!(w.store)).rejects.toThrow("no chat message");
  return 1;
}

describe.each(Object.keys(DOORS))("the %s door", (door) => {
  it("answers a client who wrote nothing", async () => {
    const w = world(new Set());
    const rows = await silentClient(door, w);
    expect(w.alarms()).toHaveLength(rows);
  });
  it("refuses with one alarm while the words cannot be read", async () => {
    const down = new Set(["intake-chat"]);
    const w = world(down);
    // the intake door holds the order and returns: its ruler is not asked
    for (let i = 0; i < 2; i += 1) {
      if (door === "intake") expect(await DOORS[door]!(w.store)).toBe("");
      else await expect(DOORS[door]!(w.store)).rejects.toThrow("is down");
    }
    expect(w.alarms()).toHaveLength(1);
    down.clear();
    const rows = await silentClient(door, w);
    expect(w.alarms()).toHaveLength(1 + rows);
  });
});
describe("the intake ruler", () => {
  it("is told no brief stands and sees the list so far", async () => {
    const shown = await DOORS.intake!(world(new Set()).store);
    expect(shown).toContain("No brief stands yet: the client's chat is "
      + "the source.");
    expect(shown).toContain("goal: walk-ins");
  });
});
