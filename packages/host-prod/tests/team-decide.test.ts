// Nothing on the team's queue waits for a person (LEDGER 4er): a senior
// seat decides each open matter and acts, and passes it up when it
// cannot.
import { marketingMemoryStore, marketingTalkHold }
  from "@payroll/marketing/marketing";
import { memoryRecords, queuedMessages }
  from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { decideMatters, type DecideDeps } from "../src/team-decide";
import { listQueue } from "../src/team-queue";

const AT = "2026-12-24T10:00:00.000Z";
const say = (act: string, more: object = {}) =>
  JSON.stringify({ act, words: "the record shows it", ...more });
const yes = JSON.stringify({ settled: true, words: "that settles it" });
const EN = "Your website is taking longer. We are trying again now.";
const AR = "يستغرق موقعكم وقتاً أطول. نحاول مرة أخرى الآن.";

async function rig(answers: Record<string, string>,
  kind = "launch-stuck", raiser?: string) {
  const records = memoryRecords(), asked: string[] = [];
  const retried: string[] = [], owner: string[][] = [];
  await records.put("senior-queue", "cafe/launch/J1", { client: "cafe",
    order: "J1", kind, at: AT, status: "open", reasons: ["failed"],
    ...raiser ? { seat: raiser } : {} });
  const store = marketingMemoryStore();
  const d: DecideDeps = { records, at: AT, store,
    seat: async () => async (a) => {
      asked.push(a.seat);
      return { text: answers[a.seat] ?? "I cannot say" };
    },
    retry: (c, j) => retried.push(`${c}/${j}`) > 0,
    host: { ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }) } } } as never,
    owner: async (_c, about) => void owner.push(about) };
  return { d, records, store, asked, retried, owner,
    item: async () => (await listQueue(records))[0]! };
}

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
  it("holds for a silent seat, tells the team once, never the client",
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
      for (let turn = 0; turn < 10; turn += 1) await decideMatters(d);
      expect(await marketingTalkHold(r.store, "cafe"))
        .toContain(`waits for ${DEAD}`);
      expect(told).toEqual([expect.objectContaining({
        to: { kind: "operator" }, kind: "to-read",
        refersTo: ["team-queue", "talk-waits", DEAD] })]);
      expect(await queuedMessages(r.records, "cafe")).toEqual([]);
      silent = false;
      await decideMatters(d);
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
        [RAISER]: JSON.stringify({ settled: true, words: "good" }) },
      "launch-stuck", RAISER);
      await decideMatters(r.d);
      expect((await turns(r.store)).all).toEqual([
        ["account-manager", "event",
          OPENING],
        ["account-manager", "answer", "the record shows it"],
        ["account-manager", "event", "the launch is tried again"],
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
        ["managing-director", "event", "neither seat settled it"]] });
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

const no = JSON.stringify({ settled: false, words: "not yet" });

describe("after a ruling", () => {
  it("tells the seat the ruling stands, and holds until it says it has it",
    async () => {
      const r = await rig({}, "launch-stuck", "operations-manager");
      const systems: string[] = [];
      let settled = false;
      const d: DecideDeps = { ...r.d, seat: async () => async (a) => {
        if (a.seat !== "operations-manager") {
          return { text: a.system.includes("the ruling stands") ? yes
            : say("hold") };
        }
        systems.push(a.system);
        return { text: JSON.stringify({ settled, words: "as I see it" }) };
      } };
      await decideMatters(d);
      await decideMatters(d);
      expect(systems.at(-1)).toContain("the ruling stands");
      expect(await marketingTalkHold(r.store, "cafe"))
        .toContain("waits for operations-manager");
      settled = true;
      await decideMatters(d);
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
        ? say("tell-client", { en: EN, ar: AR }) : say("hold") };
    } };
    for (let turn = 0; turn < 4; turn++) await decideMatters(d);
    expect((await queuedMessages(r.records, "cafe"))[0]?.en).toBe(EN);
    expect(await marketingTalkHold(r.store, "cafe")).toBeNull();
  });
});
