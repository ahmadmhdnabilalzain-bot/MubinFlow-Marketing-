// Every name a stop's row can have, with what closes it. A new kind of
// unit, or a new place that files such a row, fails here until it says
// how its row closes.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { marketingFixture } from "@payroll/marketing/marketing";
import { setupRow } from "../../worker-service/src/setup-row";
import { describe, expect, it } from "vitest";
import { actionRows } from "../src/action-rows";
import { pgRecords } from "../src/kv";
import { serviceHost } from "../src/service-host";
import {
  readBlocked, stepRan, unitRan, unitStopped, unitStuck, walkBlocked,
} from "../src/stopped";
import { WORK, rowNameOf, type Payloads, type UnitKind }
  from "../src/work-names";
import { BUILD_DONE } from "../src/owner-site";
import { C, doorsHost, rowOf, type H } from "./doors-kit";
import type { Hand } from "./kit";

const SAMPLE: { [K in UnitKind]: Payloads[K] } = {
  "agent-run": { task: { id: "t-1", agent: "copywriter" } as never },
  "due-action": null,
  "daily-read": { platform: "instagram", day: "2026-12-01" },
  "post-read": { post: "p-1", mark: "72h" },
  "alarm-pass": null,
  "alert-pass": null,
  "grant-renewal": { platform: "x" },
  "payment-callback": { body: '{"session":"cs_1"}', signature: "s" },
  "website-order-start": { order: "O-1" },
  "profile-study": { order: "O-1" },
  "finish-act": { job: { piece: "reel-1", act: "grade" },
    run: { task: { period: "2026-12" } },
    input: { piece: "reel-1", timeline: "c/other/aaaa.json" } } as never,
  "social-post": { order: "O-1", piece: "p-1", platform: "x",
    accountId: "a1" } as never,
};

const clock = (h: H) => h.time.ms as Hand;
type Case = { name: string; client?: string;
  file: (h: H) => Promise<unknown>; close: (h: H) => Promise<unknown> };

const settle = () => new Promise((f) => setTimeout(f, 250));
const unit = (kind: UnitKind) => ({ id: `u-${kind}`, client: C, kind,
  payload: SAMPLE[kind] });
const ofKind = (kind: UnitKind): Case => ({ name: rowNameOf(unit(kind)),
  file: (h) => unitStopped(h)(unit(kind), "boom"),
  close: async (h) => {
    unitRan(h)(kind, C, "done", unit(kind) as never);
    await settle();
  } });

/** A client who has paid for a period, waited long enough. */
async function waited(h: H, block: () => Promise<unknown>) {
  const w = await h.ports.store.create(C, "period-budget",
    { ...marketingFixture("period-budget"), client: C } as never);
  if (!w.ok) throw new Error(w.message);
  for (let i = 0; i < 3; i++) {
    await block();
    clock(h).set(h.time.ms() + 20 * 60_000);
  }
  await block();
}

const view = (missing: boolean) => ({ setupMissing: missing,
  orders: [{ paid: true }] }) as never;
const setUpAt = (h: H, missing: boolean) => {
  const s = serviceHost(h, BUILD_DONE);
  return setupRow(h.ports.store, C, view(missing), h.time.iso(),
    s.overdue!.bind(s), s.setUp!.bind(s));
};
const A = "5b0b5c58-0a1d-4c1e-8f3a-aaaaaaaaaaaa";
const actions = (h: H) => actionRows(h.ports.store,
  { records: pgRecords(h.db, h.time.iso) } as never, h.time.iso);
const stored = async (h: H, state: string, attempts: number) => {
  const had = await h.ports.store.get(C, "action", A);
  const next = { ...marketingFixture("action"), id: A, client: C, state,
    attempts } as never;
  const w = had.ok ? await h.ports.store.replace(C, "action", next,
    had.version) : await h.ports.store.create(C, "action", next);
  if (!w.ok) throw new Error(w.message);
};
const stuck = { id: "u-9", client: C, kind: "post-read",
  payload: SAMPLE["post-read"] };

const OTHERS: Case[] = [
  { name: "delivery", client: "host",
    file: async (h) => { for (let i = 0; i < 3; i++) await stepRan(h,
      "delivery", "no disk", "operations-manager"); },
    close: (h) => stepRan(h, "delivery") },
  { name: "no-scope", file: (h) => waited(h,
    () => walkBlocked(h, C, "2026-12")),
  close: async (h) => {
    h.ports.store.get = (async () => ({ ok: true })) as never;
    await walkBlocked(h, C, "2026-12");
  } },
  { name: "unreadable", file: (h) => waited(h,
    () => readBlocked(h, C, "boom")),
  close: (h) => readBlocked(h, C, null) },
  { name: "set-up", file: async (h) => {
    await setUpAt(h, true);
    clock(h).set(h.time.ms() + 40 * 86_400_000);
    await setUpAt(h, true);
  }, close: (h) => setUpAt(h, false) },
  { name: `unwritten-${stuck.id}`,
    file: (h) => unitStuck(h)(stuck, "disk full"),
    close: async (h) => {
      unitRan(h)("post-read", C, "not-done", stuck as never);
      await settle();
    } },
  { name: `action-${A}`, file: async (h) => {
    await stored(h, "stored", 0);
    await actions(h).after(C, [{ client: C, action: A,
      outcome: "put-back", code: "worker-fault" }]);
  }, close: async (h) => {
    await stored(h, "done", 1);
    await actions(h).after(C, []);
  } },
];

describe("every row has its closer", () => {
  it("covers every kind of unit", () => {
    expect(Object.keys(SAMPLE).sort()).toEqual(Object.keys(WORK).sort());
  });

  const table = [...(Object.keys(WORK) as UnitKind[]).map(ofKind),
    ...OTHERS];
  it.each(table)("$name is filed and then closed", async (c) => {
    const h = await doorsHost();
    const client = c.client ?? C;
    await c.file(h);
    expect((await rowOf(h, c.name, client))?.status).toBe("open");
    await c.close(h);
    expect((await rowOf(h, c.name, client))?.status).toBe("cleared");
  });

  // the background's two halves are tried in task-doors-hosts.test.ts
  it("knows every place that files such a row", () => {
    const sites: Record<string, number> = {};
    const roots = readdirSync(path.join(__dirname, "../.."))
      .map((p) => path.join(__dirname, "../..", p, "src"));
    for (const root of roots) {
      let files: string[] = [];
      try { files = readdirSync(root, { recursive: true }) as string[]; }
      catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      }
      for (const f of files.filter((x) => x.endsWith(".ts"))) {
        const text = readFileSync(path.join(root, f), "utf8");
        const n = [...text.matchAll(
          /(?<!function )\b(tellWork|toAgent)\(|\/stopped\//g)].length;
        if (n) sites[path.basename(f)] = n;
      }
    }
    expect(sites).toEqual({
      "action-rows.ts": 1, // action-<id>
      "background.ts": 1, // <half>-stopped
      "day-reads.ts": 1, // daily-read-<platform>: the lost days
      "days-proof.ts": 1, // the 30-day walk reads the open rows, files none
      "service-host.ts": 2, // set-up; and the one read of a stopped pass
      // no-scope, unreadable, unwritten-, a unit's, a step's; the two
      // paths the filing and clearing functions build; and the one read
      // for a lost day, which keeps a row from being cleared
      "stopped.ts": 9,
      "study-trade.ts": 1, // rival-trade: closed by the trade (its test)
      "website-order.ts": 1, // closes website-order-start-<order>
    });
  });
});
