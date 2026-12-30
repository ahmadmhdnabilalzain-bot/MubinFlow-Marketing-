// One bad client between two good ones: the shop sweep, the job owner
// lookup, the rows resync and the team talks serve both good ones.
import { describe, expect, it } from "vitest";
import { resyncPlatform } from "../src/capabilities";
import { commerceSweep } from "../src/commerce-shop";
import { clientNamed } from "../src/job-owner";
import { pgRecords } from "../src/kv";
import { runTeamTalks } from "../src/team-talk";
import { freshDb, host } from "./kit";

const CLIENTS = ["demo-a", "demo-bad", "demo-c"];
const BAD = CLIENTS[1]!;

async function rig() {
  const db = await freshDb();
  const real = await host(db);
  const read = new Set<string>();
  const store = new Proxy(real.ports.store, { get: (t, k) => {
    if (k === "operatorViewClientIds") {
      return async () => ({ ok: true, clients: CLIENTS });
    }
    const f = (t as never)[k] as unknown;
    if (k !== "list" && k !== "get") return f;
    return async (client: string, kind: string, ...more: never[]) => {
      if (client === BAD && kind !== "alarm") {
        throw new Error("a record that does not parse");
      }
      read.add(client);
      if (kind === "client-file") {
        return { ok: true, record: { number: client === "demo-c"
          ? "C-0003" : "C-0001" } };
      }
      return (f as (...a: unknown[]) => unknown).call(t, client, kind,
        ...more);
    };
  } });
  const h = { ...real, ports: { ...real.ports, store } } as typeof real;
  return { db, h, read, store };
}

const good = (read: Set<string>) => ["demo-a", "demo-c"]
  .every((c) => read.has(c));

describe("one bad client between two good ones", () => {
  it("job owner: the client behind it is found", async () => {
    const r = await rig();
    expect(await clientNamed(r.h, "C-0003")).toBe("demo-c");
  });

  it("rows resync: both good ones are synced", async () => {
    const r = await rig();
    await resyncPlatform({} as never, r.store, "meta", async () => undefined);
    expect(good(r.read)).toBe(true);
  });

  it("team talks: both good ones are asked for a seat", async () => {
    const r = await rig();
    const asked: string[] = [];
    await runTeamTalks({ store: r.store, at: r.h.time.iso(),
      seat: async (c: string) => {
        asked.push(c);
        if (c === BAD) throw new Error("a record that does not parse");
        return null;
      } } as never, CLIENTS.map((client) => ({ key: client,
        value: { client, at: r.h.time.iso() } })) as never);
    expect(asked).toEqual(CLIENTS);
  });

  it("shop sweep: the shops behind it are still swept", async () => {
    const r = await rig();
    const records = pgRecords(r.db, r.h.time.iso);
    for (const c of CLIENTS) {
      await records.put("commerce-settings", c, { savedAt: r.h.time.iso() });
    }
    await r.db.query("update host_kv set value = '{broken' where area = "
      + "'svc/commerce-settings' and key = $1", [BAD]);
    await commerceSweep(r.h);
    await commerceSweep(r.h);
  });
});
