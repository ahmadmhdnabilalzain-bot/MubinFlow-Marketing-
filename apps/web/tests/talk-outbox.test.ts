// What was sent with no connection waits on the device, a reload
// included, and goes by itself, in order and once (LEDGER 5bz).
import { describe, expect, it } from "vitest";
import { flush, queue, queued } from "../src/lib/talk-outbox";

const device = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => { m.set(k, v); },
    removeItem: (k: string) => { m.delete(k); } };
};
const one = { id: "a", text: "first" }, two = { id: "b", text: "then" };

describe("words sent with no connection", () => {
  it("stay on the device and go in order when it is back", async () => {
    const d = device();
    let up = false;
    const got: string[] = [];
    const send = async (_id: string, text: string) => {
      if (!up) throw new Error("no connection");
      got.push(text);
      return { ok: true };
    };
    queue(d, "t", one);
    queue(d, "t", two);
    expect(await flush(d, "t", send)).toMatchObject({ lost: true });
    // a reload reads them from the device again
    expect(queued(d, "t")).toEqual([one, two]);
    up = true;
    expect(await flush(d, "t", send)).toMatchObject({ lost: false,
      refused: [] });
    expect(got).toEqual(["first", "then"]);
    expect(queued(d, "t")).toEqual([]);
  });

  it("hands back what the server refuses, and sends the rest",
    async () => {
      const d = device();
      queue(d, "t", one);
      queue(d, "t", two);
      const out = await flush(d, "t", async (id) => id === "a"
        ? { ok: false, code: "too-long" } : { ok: true });
      expect(out.refused).toEqual([{ ...one, code: "too-long" }]);
      expect(queued(d, "t")).toEqual([]);
    });
});
