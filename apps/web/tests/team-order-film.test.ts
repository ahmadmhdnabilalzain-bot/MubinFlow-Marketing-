// A social order's film on the team's screen: played from the order's
// own folder, by a team seat, only while its bytes are the item's.
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it, vi } from "vitest";
import { GET } from "../src/app/api/team-film/route";

const state = vi.hoisted(() => ({ seat: null as any,
  records: null as any }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ records: state.records }) }));
vi.mock("../src/server/seat", async (real) => ({
  ...await real<object>(), currentSeat: async () => state.seat }));

const team = { signer: { userId: "operator-u1", role: "operator" },
  client: null };
const BYTES = Buffer.from("a film's bytes");
const sha = createHash("sha256").update(BYTES).digest("hex");

async function world(name = "a.mp4") {
  const base = mkdtempSync(path.join(os.tmpdir(), "films-"));
  mkdirSync(path.join(base, "pieces", "c1", "o1"), { recursive: true });
  writeFileSync(path.join(base, "pieces", "c1", "o1", "a.mp4"), BYTES);
  process.env["MARKETING_SOCIAL_DIR"] = base;
  state.records = memoryRecords();
  await state.records.put("senior-queue", "k", { client: "c1",
    order: "o1", piece: "s1", kind: "film-unwatched", status: "open",
    at: "2026-12-06T08:00:00.000Z", film: { name, sha } });
  state.seat = team;
}
const get = (id = "k", range?: string) => GET(new Request(
  `http://x/api/team-film?id=${id}`,
  range ? { headers: { range } } : undefined));

describe("playing a social order's film", () => {
  it("serves the team the item's file, whole or in part", async () => {
    await world();
    const all = await get();
    expect(all.status).toBe(200);
    expect(await all.text()).toBe(BYTES.toString());
    const part = await get("k", "bytes=2-5");
    expect([part.status, await part.text()])
      .toEqual([206, BYTES.toString().slice(2, 6)]);
  });

  it("serves nobody else, and no other file", async () => {
    await world();
    state.seat = { signer: { userId: "c", role: "client" }, client: "c1" };
    expect((await get()).status).toBe(404);
    state.seat = null;
    expect((await get()).status).toBe(401);
    state.seat = team;
    expect((await get("../a.mp4")).status).toBe(404);
  });

  it.each([
    ["no sign-in", null, "k", 401],
    ["a client", { signer: { userId: "c", role: "client" },
      client: "c1" }, "k", 404],
    ["a client's own operator", { signer: { userId: "o",
      role: "operator" }, client: "c1" }, "k", 404],
    ["the team, an item not on the queue", team, "other", 404],
    ["the team, a path in the id", team, "c1/o1/a.mp4", 404],
  ] as const)("gives %s no bytes", async (_who, seat, id, status) => {
    await world();
    state.seat = seat;
    const r = await get(encodeURIComponent(id));
    expect(r.status).toBe(status);
    expect(await r.text()).not.toContain(BYTES.toString());
  });

  it("serves nothing where the bytes are not the item's", async () => {
    await world();
    writeFileSync(path.join(process.env["MARKETING_SOCIAL_DIR"]!,
      "pieces", "c1", "o1", "a.mp4"), "other bytes, other length");
    expect((await get()).status).toBe(404);
  });
});
