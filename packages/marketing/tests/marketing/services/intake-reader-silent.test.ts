// A reader that fails is counted on the chat's own silences, at a press of
// Approve and after a turn alike: one row for our team at the third (at
// once where our key was refused), closed by the next answer. The client
// is told to press again, for nothing asks by itself.
import { describe, expect, it } from "vitest";
import { marketingChatRef, MarketingIntakeChatState }
  from "@payroll/contract";
import { accountFault } from "../../../../../tools/lib/seat-silence.mjs";
import { marketingListMissing, marketingOwedOnce }
  from "../../../src/marketing";
import records from "../../fixtures/main-records.json";
import { chatRig, CLIENT, HELD } from "./intake-chat-kit";
import { gateChat, licence, rest } from "./intake-gate-kit";
import { honest } from "./honest-reader";
import { attachLogo } from "./list-kit";

const WHO = "client-main";
const AGAIN = { ok: false, code: "press-again" };

const openRows = async (store: any, client: string) => {
  const r = await store.list(client, "alarm");
  if (!r.ok) throw new Error(r.message);
  return r.records.map((a: any) => a.record)
    .filter((a: any) => a.subject.includes("silent") && !a.closedAt
      && !a.answer);
};

/** A chat approved before the gate, its reader failing with `faults`
 * before it says yes. */
async function old(...faults: Error[]) {
  const h = await chatRig([], [...faults, HELD]);
  const raw = (records as unknown as Record<string, any>)["website"];
  const st = { ...raw, floor: { ...raw.floor,
    logoFiles: { ...raw.floor.logoFiles } } };
  attachLogo(st);
  const store = h.r.ports.store;
  await store.create(WHO, "intake-chat", MarketingIntakeChatState.parse(
    { ...st, status: "handed-over", review: { ...raw.review,
      whole: raw.review.whole.map((m: string[]) => m.join(":")) } }));
  const ref = marketingChatRef(WHO, "website");
  const record = async () => {
    const r = await h.chat.state(ref);
    if (!r.ok) throw new Error(r.message);
    return r.record;
  };
  return { press: () => h.chat.approve(ref), record,
    rows: () => openRows(store, WHO),
    door: () => marketingListMissing(store, WHO, "website", raw.order) };
}

describe("a reader that fails at Approve", () => {
  it("files one row at the third, closed by the press it answers",
    async () => {
      const c = await old(...[1, 2, 3].map(() => new Error("broke")));
      for (const n of [1, 2]) {
        expect(await c.press()).toMatchObject(AGAIN);
        expect((await c.record()).silences).toBe(n);
        expect(await c.rows()).toEqual([]);
      }
      expect(await c.press()).toMatchObject(AGAIN);
      expect(await c.rows()).toHaveLength(1);
      expect((await c.rows())[0].figures).toContain("press Approve");
      expect((await c.press()).ok).toBe(true);
      expect(await c.rows()).toEqual([]);
      expect((await c.record()).silences).toBeUndefined();
      // approved over all that stands: the order may be paid
      expect(await c.door()).toEqual([]);
      expect(marketingOwedOnce(await c.record())).toBe(false);
    });

  it("files at once for a refused key, closed on the next press",
    async () => {
      const c = await old(accountFault("no key"));
      expect(await c.press()).toMatchObject(AGAIN);
      expect(await c.rows()).toHaveLength(1);
      expect((await c.press()).ok).toBe(true);
      expect(await c.rows()).toEqual([]);
    });
});

describe("a reader that fails after a turn", () => {
  const late = async (fault: () => Error) => {
    let down = false;
    const c = await gateChat({ honest: async (i) => {
      if (down) throw fault();
      return honest(i);
    } });
    const first = await c.say("Here is the rest.", rest);
    expect(first.ok).toBe(true);
    down = true;
    const rows = () => openRows(c.h.r.ports.store, CLIENT);
    const say = async () => {
      const r = await c.say("Our licence is DED 4432",
        licence("DED 4432"));
      expect(r.ok).toBe(true);
    };
    return { c, say, rows, mend: () => { down = false; } };
  };

  it("files one row at the third, closed by the turn it answers",
    async () => {
      const x = await late(() => new Error("broke"));
      for (const n of [1, 2]) {
        await x.say();
        expect((await x.c.record()).silences).toBe(n);
        expect(await x.rows()).toEqual([]);
      }
      await x.say();
      expect(await x.rows()).toHaveLength(1);
      x.mend();
      await x.say();
      expect(await x.rows()).toEqual([]);
      expect((await x.c.record()).silences).toBeUndefined();
    });

  it("files at once for a refused key, closed on the next turn",
    async () => {
      const x = await late(() => accountFault("no key"));
      await x.say();
      expect(await x.rows()).toHaveLength(1);
      x.mend();
      await x.say();
      expect(await x.rows()).toEqual([]);
    });
});
