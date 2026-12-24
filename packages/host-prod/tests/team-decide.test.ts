// Nothing on the team's queue waits for a person (LEDGER 4er): a senior
// seat decides each open matter and acts, and passes it up when it
// cannot.
import { memoryRecords, queuedMessages }
  from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { decideMatters, type DecideDeps } from "../src/team-decide";
import { hostTeamSeat } from "../src/team-decide-step";
import { listQueue } from "../src/team-queue";

const AT = "2026-12-24T10:00:00.000Z";
const say = (act: string, more: object = {}) =>
  JSON.stringify({ act, why: "the record shows it", ...more });
const EN = "Your website is taking longer. We are trying again now.";
const AR = "يستغرق موقعكم وقتاً أطول. نحاول مرة أخرى الآن.";

async function rig(answers: Record<string, string>,
  kind = "launch-stuck") {
  const records = memoryRecords(), asked: string[] = [];
  const retried: string[] = [], owner: string[][] = [];
  await records.put("senior-queue", "cafe/launch/J1", { client: "cafe",
    order: "J1", kind, at: AT, status: "open", reasons: ["failed"] });
  const d: DecideDeps = { records, at: AT,
    seat: async () => async (a) => {
      asked.push(a.seat);
      return { text: answers[a.seat] ?? "I cannot say" };
    },
    fixes: { "launch-stuck": { act: "retry", says: "tries again",
      run: async (m) => {
        retried.push(`${m.client}/${m.order}`);
        return "the launch is tried again";
      } } },
    host: { ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }) } } } as never,
    owner: async (_c, about) => void owner.push(about) };
  return { d, records, asked, retried, owner,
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
  it("tries an act three times at most, an hour apart", async () => {
    const r = await rig({ "account-manager": say("retry") });
    for (const h of [10, 10, 11, 12, 13, 14]) {
      await decideMatters({ ...r.d, at: `2026-12-24T${h}:00:00.000Z` });
    }
    expect(r.retried).toHaveLength(3);
  });
  it("sends a price to the owner and asks no seat", async () => {
    const r = await rig({}, "price-not-set");
    await decideMatters(r.d);
    expect(r.asked).toEqual([]);
    expect(r.owner).toHaveLength(1);
  });
  it("has the seats act once the review hold is lifted", async () => {
    const reader = async () => async () => say("retry");
    const config = (held: boolean) => async () =>
      ({ loopConfig: () => ({ reviewHold: { held } }) });
    const r = await rig({});
    await decideMatters({ ...r.d,
      seat: await hostTeamSeat({}, config(true), reader) });
    expect(r.retried).toEqual([]);
    await decideMatters({ ...r.d,
      seat: await hostTeamSeat({}, config(false), reader) });
    expect(r.retried).toEqual(["cafe/J1"]);
  });
  it("leaves alone a matter when no seat may be asked", async () => {
    const r = await rig({});
    await decideMatters({ ...r.d, seat: async () => null });
    expect((await r.item()).state).toBe("open");
  });
});
