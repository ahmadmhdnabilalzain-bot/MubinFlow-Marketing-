// The orders page offers one download for each kind of delivery, by the
// route that will answer it, and none before there is something to take.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { orderDownload } from "../src/server/order-download";

const world = vi.hoisted(() => ({ pack: null as any, zips: new Set<string>(),
  sent: [] as { record: { version: number } }[] }));
vi.mock("../src/server/chat", () => ({ records: async () => ({}) }));
vi.mock("../src/server/load", () => ({ loadServer: async () =>
  ({ searchPack: async () => world.pack }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ ports: {
  store: { list: async () => ({ ok: true, records: world.sent }) } } }) }));
vi.mock("../src/server/data/mine-thread", () => ({ zipOf: async (
  _s: unknown, _c: string, of: string, v: number) =>
  ({ ok: world.zips.has(`${of}/${v}`) }) }));

const of = (job: string | null) =>
  orderDownload({} as never, "c1", "O1", job);

beforeEach(() => {
  world.pack = null; world.zips = new Set(); world.sent = [];
});

describe("an order's download", () => {
  it("is nothing before a delivery", async () => {
    expect(await of("J1")).toBeNull();
    expect(await of(null)).toBeNull();
  });
  it("is the website's latest delivery", async () => {
    world.sent = [{ record: { version: 1 } }, { record: { version: 2 } }];
    world.zips.add("J1/2");
    expect(await of("J1")).toBe("/client/messages/download/J1/2");
  });
  it("offers no website zip the release refuses", async () => {
    world.sent = [{ record: { version: 1 } }];
    expect(await of("J1")).toBeNull();
  });
  it("is the order's package for logo and social", async () => {
    world.zips.add("O1/1");
    expect(await of(null)).toBe("/client/messages/download/O1/1");
  });
  it("is the search pack once it may leave", async () => {
    world.pack = { approved: true, paid: true };
    expect(await of(null)).toBe("/client/messages/pack/O1");
    world.pack = { approved: true, paid: false };
    expect(await of(null)).toBeNull();
  });
});
