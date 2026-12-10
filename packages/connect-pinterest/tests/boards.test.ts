// Boards: a page listed, paging by bookmark, a bad filter refused,
// and one created once with its fields checked.
import { describe, expect, it } from "vitest";
import { CLIENT, at, healthy, json, link, rig, writer } from "./kit";

const item = (id: string, name: string) => ({ id, name,
  privacy: "PUBLIC", pin_count: 3 });

async function setup() {
  const seen: URL[] = [];
  const w = writer();
  const r = rig([...w.handlers.slice(0, 1), at("GET", "boards", (u) => {
    seen.push(u);
    return u.searchParams.get("bookmark") ? json(200, { items: [
      item("12", "Cakes")] }) : json(200, { bookmark: "next-page=",
      items: [item("11", "Bread"), { id: "x/../1", name: "bad" },
        { id: "13", name: 7 }] });
  }), ...w.handlers.slice(1)]);
  await link(r);
  return { r, w, seen };
}

describe("list boards", () => {
  it("one page, only well-formed boards, and where the next begins",
    async () => {
      const { r, seen } = await setup();
      const a: any = await r.connector.listBoards(CLIENT,
        { privacy: "PUBLIC", pageSize: 2 });
      expect(a).toEqual({ ok: true, next: "next-page=", boards: [
        { id: "11", name: "Bread", privacy: "PUBLIC", pinCount: 3 }] });
      expect(seen[0]!.searchParams.get("privacy")).toBe("PUBLIC");
      expect(seen[0]!.searchParams.get("page_size")).toBe("2");
      const b: any = await r.connector.listBoards(CLIENT,
        { bookmark: a.next });
      expect(b.boards.map((x: any) => x.id)).toEqual(["12"]);
      expect(b.next).toBeUndefined();
    });
  it("a bad filter, page size or bookmark is refused unsent",
    async () => {
      const { r, seen } = await setup();
      for (const i of [{ privacy: "ads" }, { pageSize: 251 },
        { pageSize: 0 }, { bookmark: "a b&c=1" }]) {
        expect(await r.connector.listBoards(CLIENT, i as never))
          .toMatchObject({ ok: false, code: "invalid-input" });
      }
      expect(seen).toHaveLength(0);
    });
  it("with no link there is no call", async () => {
    const r = rig();
    expect(await r.connector.listBoards(CLIENT)).toMatchObject({
      ok: false, code: "not-linked" });
  });
});

describe("create a board", () => {
  it("creates once for a key and sends only what was given",
    async () => {
      const { r, w } = await setup();
      const cap = r.host.capabilities.worker;
      const mk = (key: string, board: object) =>
        r.connector.createBoard(cap, CLIENT, { idempotencyKey: key,
          board } as never);
      const a: any = await mk("key-board-001", { name: "Bread",
        description: "Daily loaves", privacy: "SECRET" });
      expect(a).toMatchObject({ ok: true, boardId: "301",
        replayed: false });
      expect(await mk("key-board-001", { name: "Bread",
        description: "Daily loaves", privacy: "SECRET" }))
        .toMatchObject({ ok: true, replayed: true });
      expect(w.n.boards).toEqual([{ name: "Bread",
        description: "Daily loaves", privacy: "SECRET" }]);
      await mk("key-board-002", { name: "Cakes" });
      expect(w.n.boards[1]).toEqual({ name: "Cakes" });
    });
  it("refuses what the connector cannot vouch for", async () => {
    const { r, w } = await setup();
    const cap = r.host.capabilities.worker;
    const mk = (board: unknown, c: unknown = cap, key = "key-board-009") =>
      r.connector.createBoard(c as never, CLIENT,
        { idempotencyKey: key, board } as never);
    for (const b of [{}, { name: "  " }, { name: "n".repeat(201) },
      { name: "A", privacy: "ADS" }, { name: "A", description: "d"
        .repeat(501) }, { name: "pay 4111 1111 1111 1111" }]) {
      expect(await mk(b)).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
    expect(await mk({ name: "A" }, r.host.capabilities.link))
      .toMatchObject({ code: "not-permitted" });
    expect(await mk({ name: "A" }, cap, "k")).toMatchObject({
      code: "invalid-input" });
    expect(w.n.boards).toHaveLength(0);
  });
  it("Pinterest's id is checked before it is passed on", async () => {
    const r = rig([...healthy(), at("POST", "boards", () =>
      json(201, { id: "../1" }))]);
    await link(r);
    const a: any = await r.connector.createBoard(
      r.host.capabilities.worker, CLIENT, { idempotencyKey:
        "key-board-bad", board: { name: "A" } } as never);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
  });
});
