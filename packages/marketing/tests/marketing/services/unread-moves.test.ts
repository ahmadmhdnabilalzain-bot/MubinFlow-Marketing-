// A review, a hand-over and the orchestrator's triggers over a read that
// failed: none of them goes on as if nothing were on file.
import type { MarketingTask } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingHandOverConfirm, marketingHandOverLeft, marketingHandOverMoved,
  marketingHandOverOpen, marketingHandOverRows, marketingHandOverTodo,
} from "../../../src/marketing/services/talks-a";
import { marketingReadView }
  from "../../../src/marketing/services/orchestrator-facts";
import { marketingTriggers }
  from "../../../src/marketing/services/orchestrator-steps";
import { CLIENT, m2aRig, PERIOD, runFor, storeDoc } from "./m2a-kit";
import {
  ART, block, decide, review, revise, rigB, talks,
} from "./talk-share-b-kit";
import { heldRows, TIMES, unreadable } from "./unread-kit";
import { marketingUnreadForget }
  from "../../../src/marketing/services/talks-read";

const AT = "2026-12-06T09:00:00.000Z";

async function answeredPoint() {
  const r = await rigB();
  expect((await review(r, 1, { points: [block("p-1")] })).ok).toBe(true);
  expect((await decide(r, 1, "return", { items: ["Say the area."] })).ok)
    .toBe(true);
  expect((await revise(r, 2, ["p-1", "s1-1"])).ok).toBe(true);
  return r;
}
const pointTalk = async (r: Awaited<ReturnType<typeof rigB>>) =>
  (await talks(r, "review-point"))[0]!;
const breakConsult = (r: Awaited<ReturnType<typeof rigB>>, n: number) => {
  const ports = r.ports as { store: unknown };
  const good = ports.store;
  ports.store = unreadable(good, "consult", n, "refused", "get");
  return () => { ports.store = good; };
};

describe.each(TIMES)("a point's talk unread %s", (_n, times) => {
  it.each([["not-fixed", "The price is still wrong."],
    ["fixed", undefined]] as const)("loses no close: %s",
    async (how, words) => {
      const r = await answeredPoint();
      const before = await pointTalk(r);
      const mend = breakConsult(r, times);
      const a = await review(r, 2, { closes: [{ point: "p-1", how,
        ...(words ? { words } : {}) }] });
      mend();
      expect(a.ok).toBe(false);
      expect(a.message).toContain("could not be read");
      expect(await pointTalk(r)).toEqual(before);
    });
});

async function handed() {
  const r = await m2aRig();
  await storeDoc(r, ART, 1, "signed-off", {
    signOff: { by: "account-manager", date: "2026-12-06" } });
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  const task = { ...h.task,
    builtFrom: [{ artifact: ART, version: 1 }] } as never as MarketingTask;
  const got = await r.ports.store.get(CLIENT, "task", task.id);
  if (got.ok) {
    await r.ports.store.replace(CLIENT, "task", task, got.version);
  }
  expect(await marketingHandOverOpen(r.ports.store, task, AT)).toBe(true);
  return { r, task };
}

it("a good read lists the hand-over left to confirm", async () => {
  const { r, task } = await handed();
  expect(await marketingHandOverLeft(r.ports.store, task)).toHaveLength(1);
  expect(await marketingHandOverRows(r.ports.store, task, [], AT))
    .toContain("add to `used`");
});

describe.each(TIMES)("the handed document unread %s", (_n, times) => {
  const broken = async () => {
    const h = await handed();
    return { ...h, s: unreadable(h.r.ports.store, "document", times) };
  };
  it("is not 'nothing left'", async () => {
    const { s, task } = await broken();
    expect(await marketingHandOverLeft(s, task)).toBeNull();
  });
  it("refuses a hand-in with no `used` sentence", async () => {
    const { s, task } = await broken();
    expect(await marketingHandOverRows(s, task, [], AT))
      .toContain("could not be read");
  });
  it("refuses a hand-in that could not see newer work", async () => {
    const { s, task } = await broken();
    expect(await marketingHandOverMoved(s, task))
      .toContain("could not be read");
  });
  it("does not word a new task without it", async () => {
    const { s, task } = await broken();
    await expect(marketingHandOverTodo(s, task))
      .rejects.toThrow("could not be read");
  });
  it("opens nothing and confirms nothing", async () => {
    const { s, task } = await broken();
    expect(await marketingHandOverOpen(s, task, AT)).toBe(false);
    const again = await broken();
    expect(await marketingHandOverConfirm(again.s, again.task, [], AT))
      .toBeNull();
  });
});

describe.each(TIMES)("incoming work unread %s", (_n, times) => {
  it.each(["callback-event", "client-request"])("%s is not 'none'",
    async (collection) => {
      const r = await m2aRig();
      const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
        PERIOD);
      if (!v.ok) throw new Error(v.message);
      const s = unreadable(r.ports.store, collection, times);
      await expect(marketingTriggers(s, v.view))
        .rejects.toThrow("could not be read");
    });
});

describe("the row for a read that keeps failing", () => {
  const walk = (r: Awaited<ReturnType<typeof m2aRig>>) =>
    r.make().runClient({ client: CLIENT, period: PERIOD });
  it("is one, after the third failure and no sooner", async () => {
    marketingUnreadForget();
    const r = await m2aRig();
    const ports = r.ports as { store: unknown };
    ports.store = unreadable(ports.store, "callback-event", Infinity);
    for (const rows of [0, 0, 1, 1]) {
      const o = await walk(r);
      expect(o.ok).toBe(false);
      expect(await heldRows(r.ports.store, CLIENT)).toHaveLength(rows);
    }
  });
  it("is none where the third read answers", async () => {
    marketingUnreadForget();
    const r = await m2aRig();
    const ports = r.ports as { store: unknown };
    ports.store = unreadable(ports.store, "callback-event", 2);
    await walk(r);
    await walk(r);
    expect((await walk(r)).ok).toBe(true);
    expect(await heldRows(r.ports.store, CLIENT)).toHaveLength(0);
  });
});
