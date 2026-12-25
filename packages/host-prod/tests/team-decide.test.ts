// Nothing on the team's queue waits for a person (LEDGER 4er): a senior
// seat decides each open matter and acts, and passes it up when it
// cannot.
import { marketingMemoryStore, marketingTalkHold }
  from "@payroll/marketing/marketing";
import { marketingSeatsAbove } from "@payroll/contract";
import { memoryRecords, queuedMessages }
  from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { decideMatters, type DecideDeps } from "../src/team-decide";
import { listQueue } from "../src/team-queue";

const AT = "2026-12-24T10:00:00.000Z";
const say = (act: string, more: object = {}) =>
  JSON.stringify({ act, why: "the record shows it", ...more });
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
  const yes = JSON.stringify({ settled: true, words: "that settles it" });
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
  it("lets the manager above decide for a seat that cannot be asked",
    async () => {
      const DEAD = "operations-manager";
      const above = marketingSeatsAbove(DEAD)[0]!;
      const r = await rig({ "account-manager": say("retry"),
        [above]: say("hold") }, "launch-stuck", DEAD);
      const seat = r.d.seat;
      const d: DecideDeps = { ...r.d, seat: async (c) => {
        const ask = await seat(c);
        return async (a) => {
          if (a.seat === DEAD) throw new Error("no seat");
          // the manager confirms when it is also a side of the talk
          return a.task.includes('"kind":"ruling"') ? { text: yes }
            : ask!(a);
        };
      } };
      const talk = async () => {
        const got = await r.store.list("cafe", "consult", () => true);
        return got.ok ? got.records[0]!.record : undefined;
      };
      await decideMatters(d);
      await decideMatters(d);
      expect((await talk())?.state).toBe("answered");
      await decideMatters(d);
      const t = (await talk())!;
      expect(t.state).toBe("confirmed");
      expect(t.unable).toEqual([DEAD]);
      expect(t.turns!.map((x) => `${x.by}:${x.kind}`))
        .toContain(`${above}:ruling`);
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
