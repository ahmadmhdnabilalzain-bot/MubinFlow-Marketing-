import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner, type SqlRunner } from "@payroll/marketing-host-pg";
import { devicesOf, endDevice, issue, refresh, revokeRefresh, seatOfAccess }
  from "../src/server/api-tokens";
import { memoryKv, pgKv, useSharedKv, type SharedKv }
  from "../src/server/shared-kv";
import { jobWorld } from "./job-world";

// The devices of the client API live in the shared store: with the
// database, a second process (a second store object over the same
// rows) sees them, and a refresh token still gives one pair only.
let db: SqlRunner;
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
// the person of these devices is one the directory knows
vi.mock("../src/server/sign-in-core", () => ({ personOf: async () =>
  ({ client: w.owner.client, signer: w.owner.signer }) }));
beforeAll(async () => {
  w = await jobWorld();
  db = pgliteRunner(await PGlite.create() as never);
  await db.exec("create table host_kv (area text not null, key text "
    + "not null, value text not null, updated_at text not null, "
    + "primary key (area, key))");
}, 120_000);
afterAll(async () => {
  useSharedKv(null); await w?.kit.close(); await db?.close();
});

const login = async () => {
  const s = w.kit.signIn({ key: w.owner.signer.userId,
    signer: w.owner.signer, client: w.owner.client });
  if (!s.ok) throw new Error("no session");
  return issue({ signer: w.owner.signer, client: w.owner.client,
    email: "owner@kestrel.example", session: s.session, device: "phone" });
};

const kinds: [string, () => SharedKv][] = [
  ["memory", () => memoryKv()], ["postgres", () => pgKv(db)]];

describe.each(kinds)("the devices, kept in %s", (_n, make) => {
  it("give a seat, rotate once, and end on a replay", async () => {
    useSharedKv(make());
    const t = await login();
    const a = await seatOfAccess(t.accessToken);
    expect(a?.seat.client).toBe(w.owner.client);
    const n = await refresh(t.refreshToken);
    expect(n).not.toBeNull();
    expect(await seatOfAccess(t.accessToken)).toBeNull();
    expect(await refresh(t.refreshToken)).toBeNull();
    expect(await seatOfAccess(n!.accessToken)).toBeNull();
  });
  it("never give two pairs for one refresh token", async () => {
    useSharedKv(make());
    const t = await login();
    const both = await Promise.all([refresh(t.refreshToken),
      refresh(t.refreshToken)]);
    expect(both.filter((x) => x !== null).length).toBeLessThanOrEqual(1);
    for (const x of both) {
      if (x) expect(await seatOfAccess(x.accessToken)).toBeNull();
    }
  });
  it("list a person's own devices, and sign one out", async () => {
    useSharedKv(make());
    const t = await login();
    const seat = (await seatOfAccess(t.accessToken))!.seat;
    const l = await devicesOf(seat, t.device);
    expect(l.devices.find((d) => d.id === t.device))
      .toMatchObject({ name: "phone", current: true });
    expect(await endDevice(seat, "dev_nope")).toBe(false);
    expect(await endDevice(seat, t.device)).toBe(true);
    expect(await seatOfAccess(t.accessToken)).toBeNull();
    await revokeRefresh(t.refreshToken);
  });
});

describe("a second process on the same database", () => {
  it("knows a device the first made, and its refresh", async () => {
    useSharedKv(pgKv(db));
    const t = await login();
    useSharedKv(pgKv(db));
    expect((await seatOfAccess(t.accessToken))?.device).toBe(t.device);
    const n = await refresh(t.refreshToken);
    expect(n).not.toBeNull();
    useSharedKv(pgKv(db));
    expect(await refresh(t.refreshToken)).toBeNull();
    expect(await seatOfAccess(n!.accessToken)).toBeNull();
  });
  it("keeps only hashes of the tokens", async () => {
    useSharedKv(pgKv(db));
    const t = await login();
    const rows = await db.query("select key, value from host_kv");
    const all = JSON.stringify(rows.rows);
    expect(all).not.toContain(t.accessToken);
    expect(all).not.toContain(t.refreshToken);
  });
});
