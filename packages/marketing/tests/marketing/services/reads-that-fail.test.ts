// A read that fails is never "nothing there": the matter holds, or is asked
// again, and says so by name.
import { describe, expect, it, vi } from "vitest";
import { marketingPostToMaker }
  from "../../../src/marketing/services/changes-post";
import { marketingUnchanged }
  from "../../../src/marketing/services/changes-unchanged";
import { MARKETING_ORDER_UNKNOWN, marketingAboutPost }
  from "../../../src/marketing/services/talk-door";
import { marketingWhichOrderAgain }
  from "../../../src/marketing/services/which-order";

const down = { ok: false, code: "store-failed", message: "down" };
const never = async () => down;
const post = { id: "p1",
  builtFrom: [{ artifact: "copy-deliverable", version: 1 }] };

describe("a read that fails", () => {
  it("leaves the post's talk holding every order", async () => {
    const about = await marketingAboutPost({ list: never } as never, "c",
      post as never);
    expect(about.order).toBe(MARKETING_ORDER_UNKNOWN);
  });

  it("says a part was not read, not that nothing was there", async () => {
    const s = { get: never, list: never, replace: never, create: never,
      tx: never };
    const got = await marketingPostToMaker(s as never, "c", {} as never,
      "2026-12-05", post, undefined);
    expect(got).toMatchObject({ unread: true });
  });

  it.each(["client-change", "document"])(
    "refuses `unchanged` as unread where the %s read fails", async (kind) => {
      const part = { artifact: "copy-deliverable", version: 1 };
      const change = { record: { about: { type: "piece",
        returned: [part] } } };
      const tx = { list: async (_: string, of: string) => (of === kind
        ? down : { ok: true, records: [change] }) };
      const got = await marketingUnchanged(tx as never,
        { client: "c", ...part, reason: "r", at: "a" } as never);
      expect(got).toMatchObject({ ok: false, code: "store-failed" });
    });

  it("keeps an order question open and writes nothing", async () => {
    const write = vi.fn(never);
    const row = { subject: "which-order t1 plan 1", instant: "a",
      closedAt: undefined };
    await marketingWhichOrderAgain({ get: never, replace: write,
      create: write, list: async () => ({ ok: true,
        records: [{ record: row }] }) } as never, "c",
    "2026-12-05T00:00:00Z");
    expect(write).not.toHaveBeenCalled();
  });
});
