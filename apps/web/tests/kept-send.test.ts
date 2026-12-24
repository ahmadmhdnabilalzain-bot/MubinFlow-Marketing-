// The confirm box, the team's question and uploads: what could not be
// sent stays on the device, files too, until it is taken (LEDGER 5bz).
import { describe, expect, it } from "vitest";
import { drain, type Box, type Kept } from "../src/lib/kept-send";

function box(): Box {
  const m = new Map<string, Kept>();
  return { all: async () => [...m.values()],
    put: async (x) => { m.set(x.id, x); },
    remove: async (id) => { m.delete(id); } };
}
const file = new File(["menu"], "menu.txt");
const one: Kept = { id: "a", fields: [["text", "hi"], ["files", file]] };

describe("a form sent with no connection", () => {
  it("keeps the file until the server takes it, then drops it",
    async () => {
      const b = box();
      await b.put(one);
      const down = await drain(b, async () => {
        throw new Error("no connection");
      });
      expect(down).toMatchObject({ lost: true, sent: 0 });
      expect((await b.all())[0]?.fields[1]?.[1]).toBe(file);
      const up = await drain(b, async () => ({ ok: true }));
      expect(up).toMatchObject({ lost: false, sent: 1, refused: [] });
      expect(await b.all()).toEqual([]);
    });

  it("says why the server refused it", async () => {
    const b = box();
    await b.put(one);
    const out = await drain(b, async () => ({ ok: false, code: "closed" }));
    expect(out.refused).toEqual(["closed"]);
    expect(await b.all()).toEqual([]);
  });
});
