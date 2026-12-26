// A write whose answer could not be read is not sent a second time.
import { describe, expect, it } from "vitest";
import type { Handler } from "./kit";
import { at, CLIENT, json, link, rig, writer } from "./kit";

async function world(handlers: Handler[]) {
  const r = rig([...handlers, ...writer().handlers]);
  await link(r);
  return { r, w: r.host.capabilities.worker, c: r.connector as any };
}

describe("a board whose answer was lost", () => {
  it("is not made a second time", async () => {
    let sent = 0;
    const x = await world([at("POST", "boards", () => {
      if (++sent === 1) throw new Error("socket hang up");
      return json(201, { id: "900" });
    })]);
    const make = () => x.c.createBoard(x.w, CLIENT, { idempotencyKey:
      "key-board-0001", board: { name: "Breads" } });
    expect((await make()).ok).toBe(false);
    const again = await make();
    expect(again).toMatchObject({ ok: false, code: "platform-error" });
    expect(again.message).toContain("was not seen");
    expect(sent).toBe(1);
  });
});
