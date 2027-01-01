import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  fileRecords, memoryRecords, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import {
  finishItem, giveBack, listQueue, queueDetail, takeItem, TEAM_QUEUE,
} from "../src/team-queue";

const AT = "2026-12-20T08:00:00.000Z", NOW = "2026-12-23T08:00:00.000Z";
const sara = { id: "operator-a", name: "a" };
const omar = { id: "operator-b", name: "b" };
const held = "cafe/ord-1/p1";

async function seeded(r: ServiceRecords = memoryRecords()) {
  await r.put(TEAM_QUEUE, held, { client: "cafe", order: "ord-1",
    piece: "p1", kind: "piece-held", seat: "account-manager",
    status: "open", reasons: ["the caption names a price"], at: AT });
  await r.put(TEAM_QUEUE, "bake/ord-2/issue", { client: "bake",
    order: "ord-2", kind: "issue-reply", status: "open",
    seat: "account-manager",
    at: "2026-12-19T08:00:00.000Z" });
  return r;
}
const one = async (r: ServiceRecords, id = held) =>
  (await listQueue(r)).find((i) => i.id === id)!;

describe("the team's queue", () => {
  it("lists the oldest first, with client, kind and order", async () => {
    const list = await listQueue(await seeded());
    expect(list.map((i) => [i.client, i.kind, i.order, i.state]))
      .toEqual([["bake", "issue-reply", "ord-2", "open"],
        ["cafe", "piece-held", "ord-1", "open"]]);
  });

  it("keeps the first taker when a second one tries", async () => {
    const r = await seeded();
    expect(await takeItem(r, held, sara, NOW)).toEqual({ ok: true });
    expect(await takeItem(r, held, omar, NOW))
      .toEqual({ ok: false, code: "taken" });
    expect((await one(r)).takenBy?.id).toBe(sara.id);
  });

  it("gives one of two takers at once the item", async () => {
    const folder = mkdtempSync(path.join(tmpdir(), "queue-"));
    const r = await seeded(fileRecords(folder));
    const both = await Promise.all([takeItem(r, held, sara, NOW),
      takeItem(fileRecords(folder), held, omar, NOW)]);
    expect(both.filter((a) => a.ok)).toHaveLength(1);
    expect((await one(r)).log).toHaveLength(1);
  });

  it("needs a note to mark done, and keeps the history", async () => {
    const r = await seeded();
    const long = "word ".repeat(700).trim();
    await takeItem(r, held, sara, NOW);
    expect(await finishItem(r, held, sara, "  ", NOW))
      .toEqual({ ok: false, code: "note-needed" });
    // a long note is kept; only past the abuse guard is it refused
    expect(await finishItem(r, held, sara, "x".repeat(100_001), NOW))
      .toEqual({ ok: false, code: "note-long" });
    expect(await finishItem(r, held, omar, "mine", NOW))
      .toEqual({ ok: false, code: "taken" });
    expect(await finishItem(r, held, sara, long, NOW))
      .toEqual({ ok: true });
    const done = await one(r);
    expect(done.state).toBe("done");
    expect(done.log.map((e) => [e.act, e.by, e.note ?? ""])).toEqual([
      ["taken", sara.id, ""], ["done", sara.id, long]]);
    expect(await takeItem(r, held, omar, NOW))
      .toEqual({ ok: false, code: "done" });
  });

  it("lets the holder give it back, or the owner", async () => {
    const r = await seeded();
    await takeItem(r, held, sara, NOW);
    expect(await giveBack(r, held, omar, NOW))
      .toEqual({ ok: false, code: "taken" });
    expect(await giveBack(r, held, { ...omar, owner: true }, NOW))
      .toEqual({ ok: true });
    expect((await one(r)).state).toBe("open");
    expect(await takeItem(r, held, omar, NOW)).toEqual({ ok: true });
  });

  it("shows a released piece as closed, and a new one again", async () => {
    const r = await seeded();
    await finishItem(r, held, sara, "checked", NOW);
    const src = await r.get<object>(TEAM_QUEUE, held);
    await r.put(TEAM_QUEUE, held, { ...src, status: "released" });
    expect((await one(r)).state).toBe("done");
    await r.put(TEAM_QUEUE, held, { ...src, at: NOW, status: "open" });
    expect((await one(r)).state).toBe("open");
    expect((await one(r)).log).toHaveLength(1);
    await r.put(TEAM_QUEUE, held, { ...src, at: "2026-12-24T00:00:00.000Z",
      status: "released" });
    expect((await one(r)).state).toBe("released");
  });

  it("says nothing is there for an unknown item", async () => {
    expect(await takeItem(memoryRecords(), "x/y", sara, NOW))
      .toEqual({ ok: false, code: "not-found" });
  });

  it("shows the piece and the comment behind an item", async () => {
    const r = await seeded();
    await r.put("social-order", "cafe/ord-1", { pieces: [{ id: "p1",
      kind: "post", platform: "instagram", day: "2027-01-02",
      caption: { en: "Fresh bread", ar: "" }, check: "held" }] });
    expect((await queueDetail(r, held))?.piece).toMatchObject({
      platform: "instagram", caption: { en: "Fresh bread" } });
    await r.put(TEAM_QUEUE, "cafe/c7/unread", { client: "cafe",
      kind: "comment-unread", status: "open", at: AT });
    await r.put("client-comments", "cafe/c7", { words: "too dark" });
    expect((await queueDetail(r, "cafe/c7/unread"))?.comment)
      .toBe("too dark");
  });
});
