// A chat main wrote has no verdict over all that stands. Approved and not
// paid, one press of Approve reads it and keeps their yes; paid, it is
// never shut or asked again.
import { describe, expect, it } from "vitest";
import {
  marketingChatKey, marketingChatRef, MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingListMissing }
  from "../../../src/marketing";
import records from "../../fixtures/main-records.json";
import { attachLogo } from "./list-kit";
import { chatRig, HELD, YES } from "./intake-chat-kit";

const WHO = "client-main";
const ONCE = "your approval once more: open the chat, read your answers "
  + "and press Approve";

/** Main's record, with the logo file its logo line speaks of. */
const main = () => {
  const raw = (records as unknown as Record<string, any>)["website"];
  const st = { ...raw, floor: { ...raw.floor,
    logoFiles: { ...raw.floor.logoFiles } } };
  attachLogo(st);
  return MarketingIntakeChatState.parse({ ...st,
    status: "handed-over", review: { ...raw.review,
      whole: raw.review.whole.map((m: string[]) => m.join(":")) } });
};

async function old(verdict = HELD) {
  const h = await chatRig([], [verdict]);
  const store = h.r.ports.store;
  await store.create(WHO, "intake-chat", main());
  const record = async () => {
    const r = await store.get(WHO, "intake-chat",
      marketingChatKey(WHO, "website"));
    if (!r.ok) throw new Error(r.message);
    return r.record;
  };
  const door = () => marketingListMissing(store, WHO, "website",
    main().order);
  const approve = () =>
    h.chat.approve(marketingChatRef(WHO, "website"));
  const ref = marketingChatRef(WHO, "website");
  const pay = async () => {
    const made = await store.create(WHO, "signup-order", {
      id: main().order, client: WHO, period: { start: "2026-12-01",
        end: "2026-12-31", days: 31 }, lines: [{ kind: "service",
        description: "Site", quantity: 1, unitFils: 100,
        netFils: 100 }], netFils: 100, grossFils: 100, state: "paid",
      notices: [], createdAt: "2026-12-01T08:00:00.000Z" } as never);
    expect(made.ok ? "" : made.message).toBe("");
  };
  return { h, store, record, door, approve, ref, pay };
}

describe("a chat approved before the gate", () => {
  it("is told to approve once more, and one press does it", async () => {
    const c = await old();
    expect(await c.door()).toEqual([ONCE]);
    expect((await c.approve()).ok).toBe(true);
    expect(await c.door()).toEqual([]);
    expect((await c.record()).status).toBe("handed-over");
    expect((await c.record()).confirmedAt).toBe(main().confirmedAt);
  });

  it("opens the chat again where the reader cannot say yes", async () => {
    const c = await old({ ...YES, enough: false, gaps: ["the offer"] });
    const y = await c.approve();
    expect(y.ok).toBe(false);
    expect((await c.record()).status).toBe("open");
    expect((await c.record()).confirmedAt).toBeUndefined();
    expect(await c.door()).not.toEqual([]);
  });

  it("paid, it is never shut or asked again", async () => {
    const c = await old(YES);
    await c.pay();
    expect(await c.door()).toEqual([]);
  });

  it("paid, an approve reads nothing and opens nothing", async () => {
    const c = await old({ ...YES, enough: false, gaps: ["the offer"] });
    await c.pay();
    const before = await c.record();
    expect((await c.approve()).ok).toBe(false);
    expect(c.h.reviews).toHaveLength(0);
    expect(await c.record()).toEqual(before);
  });

  it("paid counts for that order alone, never for a new purchase",
    async () => {
      const c = await old();
      await c.pay();
      expect(await marketingListMissing(c.store, WHO, "website"))
        .not.toEqual([]);
    });

  it("the one press passes the checks any approve passes", async () => {
    const c = await old();
    const codes = async (r: Promise<{ ok: boolean; code?: string }>) =>
      (await r).code;
    expect(await codes(c.h.chat.approve(c.ref, "0".repeat(64))))
      .toBe("list-changed");
    const stale = await c.h.chat.confirm(c.ref, "", true, undefined,
      { seen: "0".repeat(64) });
    expect(stale.ok ? "" : stale.message).toContain("changed");
    expect(c.h.reviews).toHaveLength(0);
    expect(await c.door()).toEqual([ONCE]);
  });
  it("one press on an old yes with no logo file opens the chat",
    async () => {
      const c = await old();
      const had: any = await c.store.list(WHO, "intake-chat");
      const { record, version } = had.records[0];
      await c.store.replace(WHO, "intake-chat",
        { ...record, uploads: [] }, version);
      const y = await c.approve();
      expect(y.ok ? "" : y.message).toMatch(/logo/i);
      expect((await c.record()).status).toBe("open");
    });
});
