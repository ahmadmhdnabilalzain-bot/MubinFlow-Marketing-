// The count of a failing read outlives the process, its row closes at the
// next good read and opens again, and the verdict of a judged attempt is
// on file beside its decision.
import { beforeEach, describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "../../../src/marketing";
import {
  marketingKeptAll, marketingUnreadForget, marketingUnreadTell,
} from "../../../src/marketing/services/talks-read";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import { CLIENT, m2aRig } from "./m2a-kit";
import { ask, judge, make, maker, mkRig, reviewer } from "./mk-kit";
import { heldRows, unreadable } from "./unread-kit";

const AT = "2026-12-06T09:00:00.000Z";
beforeEach(marketingUnreadForget);

const fail = async (s: any, n: number, at = AT) => {
  const bad = unreadable(s, "consult", Infinity);
  for (let i = 0; i < n; i += 1) {
    await marketingKeptAll(bad, CLIENT, "consult");
    await marketingUnreadTell(s, CLIENT, at);
  }
};
const read = async (s: any) => {
  await marketingKeptAll(s, CLIENT, "consult");
  await marketingUnreadTell(s, CLIENT, AT);
};
const open = async (s: any) =>
  (await heldRows(s, CLIENT)).filter((r: any) => !r.closedAt);

describe("the count of a failing read", () => {
  it("is kept over restarts", async () => {
    const s = marketingMemoryStore();
    for (let i = 0; i < 3; i += 1) {
      marketingUnreadForget();
      await fail(s, 1);
    }
    expect(await open(s)).toHaveLength(1);
  });
  it("closes its row at a good read and opens it again", async () => {
    const s = marketingMemoryStore();
    await fail(s, 3);
    await read(s);
    expect(await open(s)).toEqual([]);
    await fail(s, 2);
    expect(await open(s)).toEqual([]);
    await fail(s, 1);
    expect(await open(s)).toHaveLength(1);
    expect(await heldRows(s, CLIENT)).toHaveLength(1);
  });
  const noCount = (s: any) => ({ ...s, transaction: async () =>
    ({ ok: false, code: "transaction-failed", message: "down" }) });
  it("tells at once where the count cannot be written", async () => {
    const s = marketingMemoryStore();
    await fail(noCount(s), 1);
    expect(await open(s)).toHaveLength(1);
  });
  it("throws where nobody can be told", async () => {
    const s = noCount(marketingMemoryStore()) as any;
    s.create = s.transaction;
    await expect(fail(s, 1)).rejects.toThrow("nobody could be told");
  });
});

describe("the take-up over unread records", () => {
  it("tells of a talk list that never answers", async () => {
    const r = await m2aRig();
    const s = unreadable(r.ports.store, "consult", Infinity);
    for (let n = 0; n < 5; n += 1) {
      await marketingTalksTakeUp(s, CLIENT, AT);
    }
    expect(await open(r.ports.store)).toHaveLength(1);
  });
  it("tells of the task of a ruling that never answers", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "consult", {
      ...(await import("@payroll/engine/marketing")).marketingTalkOpen({
        id: "t-1", client: CLIENT, channel: "consult",
        opener: "copywriter", to: "marketing-strategist",
        question: "Warm?", askerTask: "a", consultTask: "b" }, AT) });
    const s = unreadable(r.ports.store, "task", Infinity, "refused", "get");
    for (let n = 0; n < 5; n += 1) {
      await marketingTalksTakeUp(s, CLIENT, AT);
    }
    expect(await open(r.ports.store)).toHaveLength(1);
  });
});

describe("a judged attempt over an unread talk", () => {
  const rig = async () => {
    const r = await mkRig();
    const m = ask(await (await maker(r)).call("media_make",
      make("still-one", "key-unread-1")));
    expect(m.ok, m.message).toBe(true);
    const q = await reviewer(r);
    const refuse = async () => ask(await q.call("media_make",
      judge("still-one", 1, "refuse", { note: "Cold light" })));
    const talks = async () => {
      const l = await r.ports.store.list(CLIENT, "consult",
        (t) => t.channel === "attempt-judge");
      return l.ok ? l.records : [];
    };
    return { r, refuse, talks };
  };
  it("files nothing, then both once on the retry", async () => {
    const { r, refuse, talks } = await rig();
    const ports = r.ports as { store: unknown };
    const good = ports.store;
    ports.store = unreadable(good, "consult", 1, "refused", "get");
    const first = await refuse();
    ports.store = good;
    expect(first.message)
      .toContain("could not be read");
    expect(await talks()).toEqual([]);
    { const a = await refuse(); expect(a.ok, a.message).toBe(true); }
    { const a = await refuse(); expect(a.ok, a.message).toBe(true); }
    const t = await talks();
    expect(t).toHaveLength(1);
    expect(t[0]!.record.turns.filter((x) =>
      x.text.startsWith("Attempt 1 "))).toHaveLength(1);
  });
  it("files a verdict missing beside a filed decision", async () => {
    const { r, refuse, talks } = await rig();
    { const a = await refuse(); expect(a.ok, a.message).toBe(true); }
    const [t] = await talks();
    await r.ports.store.remove(CLIENT, "consult", t!.record.id, t!.version);
    { const a = await refuse(); expect(a.ok, a.message).toBe(true); }
    expect(await talks()).toHaveLength(1);
  });
});

describe("an answered row of a failing read", () => {
  it("opens again on the next outage only", async () => {
    const s = marketingMemoryStore();
    await fail(s, 3);
    await marketingAnswerAlarm(s, CLIENT, "talk-held",
      "unread the consult records", AT, "account-manager",
      { kind: "action", words: "It is being seen to." });
    await fail(s, 4);
    expect((await open(s)).filter((r: any) => !r.answer)).toEqual([]);
    await read(s);
    const later = "2027-01-20T09:00:00.000Z";
    await fail(s, 3, later);
    expect((await open(s)).filter((r: any) => !r.answer)).toHaveLength(1);
  });
});
