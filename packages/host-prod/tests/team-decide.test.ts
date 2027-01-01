// Nothing on the team's queue waits for a person (LEDGER 4er): a senior
// seat decides each open matter and acts, and passes it up when it
// cannot.
import { marketingTalkHold } from "@payroll/marketing/marketing";
import { queuedMessages } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { decideMatters, type DecideDeps } from "../src/team-decide";
import { AR, EN, rig, say, yes } from "./team-kit";
import { ALL_POINTS }
  from "../../../tools/lib/points-testkit.mjs";

describe("a waiting matter is decided by a seat", () => {
  it("the account manager acts, once, and the page shows it", async () => {
    const r = await rig({ "account-manager": say("retry") });
    await decideMatters(r.d);
    await decideMatters(r.d);
    expect(r.asked).toEqual(["account-manager"]);
    expect(r.retried).toEqual(["cafe/J1"]);
    const item = await r.item();
    expect(item.takenBy?.name).toBe("Account manager");
    expect(item.log[0]!.note).toContain("tried again");
  });
  it("passes up what the first seat cannot settle", async () => {
    const r = await rig({ "managing-director": say("hold") });
    await decideMatters(r.d);
    expect(r.asked).toEqual(["account-manager", "managing-director"]);
    expect((await r.item()).takenBy?.name).toBe("Managing director");
  });
  it("tells the client in the seat's words", async () => {
    const r = await rig({ "account-manager":
      say("tell-client", { en: EN, ar: AR }) });
    await decideMatters(r.d);
    expect((await queuedMessages(r.records, "cafe"))[0]?.en).toBe(EN);
  });
  it("goes to the owner only for money or law", async () => {
    const vague = await rig({ "account-manager": say("owner") });
    await decideMatters(vague.d);
    expect(vague.owner).toEqual([]);
    const money = await rig({ "account-manager":
      say("owner", { about: "money" }) });
    await decideMatters(money.d);
    expect(money.owner).toHaveLength(1);
  });
  it("never retries what is not a stuck launch", async () => {
    const r = await rig({ "account-manager": say("retry") }, "ads-held");
    await decideMatters(r.d);
    expect(r.retried).toEqual([]);
  });
  it("leaves alone a matter when no seat may be asked", async () => {
    const r = await rig({});
    await decideMatters({ ...r.d, seat: async () => null });
    expect((await r.item()).state).toBe("open");
  });
});

describe("the seat whose matter it is confirms the decision", () => {
  it("asks it, and holds delivery until it has answered", async () => {
    const quiet = await rig({ "account-manager": say("retry") },
      "launch-stuck", "operations-manager");
    await decideMatters(quiet.d);
    expect(quiet.asked).toEqual(["account-manager", "operations-manager"]);
    expect(await marketingTalkHold(quiet.store, "cafe"))
      .toContain("waits for operations-manager");
    const r = await rig({ "account-manager": say("retry"),
      "operations-manager": yes }, "launch-stuck", "operations-manager");
    await decideMatters(r.d);
    expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
    await decideMatters(r.d);
    expect(r.asked).toEqual(["account-manager", "operations-manager"]);
  });
  it("holds for a silent seat, tells the account manager once",
    async () => {
      const DEAD = "operations-manager";
      const r = await rig({ "account-manager": say("retry") },
        "launch-stuck", DEAD);
      const told: unknown[] = [];
      let silent = true;
      const seat = r.d.seat;
      const d: DecideDeps = { ...r.d,
        host: { ports: { notify: { put: async (_c: string, n: object) => {
          told.push(n);
          return { ok: true };
        } }, store: { get: async () => ({ ok: false }) } } } as never,
        seat: async (c) => {
          const ask = await seat(c);
          return async (a) => {
            if (a.seat !== DEAD) return ask!(a);
            if (silent) throw new Error("no seat");
            return { text: yes };
          };
        } };
      // a pass a day: past every wait of a silent seat (talk-calls.ts)
      const day = (n: number) => ({ ...d, at: new Date(Date.parse(d.at)
        + n * 86_400_000).toISOString() });
      for (let turn = 0; turn < 10; turn += 1) await decideMatters(day(turn));
      expect(await marketingTalkHold(r.store, "cafe"))
        .toContain(`waits for ${DEAD}`);
      // the alarm is the one telling: no notice to the operator
      expect(told).toEqual([]);
      const l = await r.store.list("cafe", "alarm", () => true);
      expect(l.ok && l.records.map((x) => [x.record.kind, x.record.owner]))
        .toEqual([["talk-held", "account-manager"]]);
      expect(await queuedMessages(r.records, "cafe")).toEqual([]);
      // not yet due again at the instant of the last pass: not called
      silent = false;
      await decideMatters(day(9));
      expect(await marketingTalkHold(r.store, "cafe"))
        .toContain(`waits for ${DEAD}`);
      // no count ends it (talk-calls.ts, (a)): asked again once due
      await decideMatters(day(10));
      expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
    });
  it("opens none for a seat's own matter", async () => {
    const r = await rig({ "account-manager": say("retry") },
      "launch-stuck", "account-manager");
    await decideMatters(r.d);
    expect(r.asked).toEqual(["account-manager"]);
    expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
  });
});

describe("the team talk holds the seats' own words and no others", () => {
  const RAISER = "operations-manager";
  const OPENING = "launch-stuck: failed";
  const turns = async (store: DecideDeps["store"]) => {
    const got = await store.list("cafe", "consult", () => true);
    if (!got.ok) throw new Error(got.message);
    const t = got.records[0]!.record;
    return { state: t.state,
      all: t.turns!.map((x) => [x.by, x.kind, x.text]) };
  };
  it("files the seat's words as its answer, and what was done as an event",
    async () => {
      const r = await rig({ "account-manager": say("retry"),
        [RAISER]: JSON.stringify({ settled: true, words: "good",
          points: ALL_POINTS }) },
      "launch-stuck", RAISER);
      await decideMatters(r.d);
      expect((await turns(r.store)).all).toEqual([
        ["account-manager", "event",
          OPENING],
        ["account-manager", "answer", "the record shows it"],
        ["account-manager", "event",
          "the launch is tried again once this is confirmed"],
        [RAISER, "confirm", "good"]]);
    });
  it("refuses a decision with no words, and passes it up", async () => {
    const r = await rig({
      "account-manager": JSON.stringify({ act: "retry", why: "x" }),
      "managing-director": say("hold") });
    await decideMatters(r.d);
    expect((await r.item()).takenBy?.name).toBe("Managing director");
    expect(r.retried).toEqual([]);
  });
  it("when neither seat settles: an event, the talk open, the team told",
    async () => {
      const r = await rig({}, "launch-stuck", RAISER);
      const told: unknown[] = [];
      const d: DecideDeps = { ...r.d, host: { ports: {
        notify: { put: async (_c: string, n: object) => {
          told.push(n);
          return { ok: true };
        } }, store: { get: async () => ({ ok: false }) } } } as never };
      await decideMatters(d);
      expect(await turns(r.store)).toEqual({ state: "open", all: [
        ["managing-director", "event",
          OPENING],
        ["managing-director", "event", "neither seat settled it"],
        ["managing-director", "event",
          "managing-director gave no words when asked"]] });
      expect((await r.item()).takenBy).toBeNull();
      expect(told).toHaveLength(1);
      expect(await queuedMessages(r.records, "cafe")).toEqual([]);
      expect(await marketingTalkHold(r.store, "cafe"))
        .toContain("waits for managing-director");
    });
  it("files nothing in a seat's name when neither settles and no seat "
    + "raised it", async () => {
    const r = await rig({});
    await decideMatters(r.d);
    expect(await r.item()).toMatchObject({ state: "open", takenBy: null,
      log: [] });
  });
});

const no = JSON.stringify({ settled: false, words: "not yet",
  points: ALL_POINTS });

describe("after a ruling", () => {
  it("tells the seat the ruling stands, and holds until it says it has it",
    async () => {
      const r = await rig({}, "launch-stuck", "operations-manager");
      const systems: string[] = [];
      let settled = false;
      const d: DecideDeps = { ...r.d, seat: async () => async (a) => {
        if (a.seat !== "operations-manager") {
          return { text: a.system.includes("the ruling stands") ? yes
            : say("hold", { stands: true }) };
        }
        systems.push(a.system);
        // no to the decision; to the ruling, nothing readable until `settled`
        if (a.system.includes("the ruling stands") && !settled) {
          return { text: "later" };
        }
        return { text: JSON.stringify({ settled, words: "as I see it",
          points: ALL_POINTS }) };
      } };
      await decideMatters(d);
      await decideMatters(d);
      expect(systems.at(-1)).toContain("the ruling stands");
      expect(await marketingTalkHold(r.store, "cafe"))
        .toContain("waits for operations-manager");
      settled = true;
      // its one call gave nothing: due 10 minutes on (talk-calls.ts)
      await decideMatters({ ...d,
        at: new Date(Date.parse(d.at) + 600_000).toISOString() });
      expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
    });
  it("does what the manager above rules, inside the same run", async () => {
    const r = await rig({}, "launch-stuck", "operations-manager");
    // the manager rules once the last round is spent, and only then writes
    const d: DecideDeps = { ...r.d, seat: async () => async (a) => {
      if (a.seat === "operations-manager") {
        return { text: a.system.includes("the ruling stands") ? yes : no };
      }
      if (a.system.includes("the ruling stands")) return { text: yes };
      const rounds = a.task.split('"kind":"again"').length - 1;
      return { text: rounds >= 3
        ? say("tell-client", { en: EN, ar: AR, stands: false })
        : say("hold") };
    } };
    for (let turn = 0; turn < 4; turn++) await decideMatters(d);
    expect((await queuedMessages(r.records, "cafe"))[0]?.en).toBe(EN);
    expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
  });
});
