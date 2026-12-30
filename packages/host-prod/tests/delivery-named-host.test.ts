// We never host (LEDGER 4qt): every client gets the zip, whatever host
// they named. The server's delivery step runs on the real delivery rule
// over a job ready to go out.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import {
  marketingDeliverZip, marketingRecordHosting,
} from "@payroll/marketing/marketing";
import {
  agent, C, client, ready, reportsFor, RIGHTS, SITE, world,
} from "../../marketing/tests/marketing/zip-kit";
import type { Deliver } from "../src/deliver-due";
import { heldRow } from "../src/held-row";
import { deliverDue, type OrderDeps } from "../src/runner-orders";

vi.spyOn(console, "warn").mockImplementation(() => {});

async function due(named: string) {
  const w = await world();
  await ready(w);
  const hosting = (host: string) => marketingRecordHosting(w.env, {
    client: C, jobNumber: w.job, host: host as never,
    domain: "rimal.example", registrar: "A UAE registrar",
    dnsHolder: "unknown", at: w.now(), by: client });
  await hosting(named);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "named-"));
  const builds = fs.mkdtempSync(path.join(os.tmpdir(), "named-b-"));
  const file = path.join(dir, "order.json");
  fs.writeFileSync(file, "{}");
  fs.mkdirSync(path.join(dir, "build"));
  fs.writeFileSync(path.join(dir, "build/index.html"), "x");
  const keys = new Set<string>();
  const db = { query: async (q: string, p: string[]) => {
    const key = p.join("|").includes("deliver:") ? p[0]! : null;
    if (q.startsWith("select")) {
      return { rows: key && keys.has(key) ? [{}] : [] };
    }
    if (p[0]!.startsWith("svc/")) return { rows: [{}] };
    const fresh = !keys.has(p[0]!);
    keys.add(p[0]!);
    return { rows: fresh ? [{}] : [] };
  } };
  const h = { time: { iso: () => w.now() }, db, ports: {
    store: Object.assign(Object.create(w.store), {
      operatorViewClientIds: async () => ({ ok: true, clients: [C] }) }),
    notify: { put: async () => ({ ok: true }) } } };
  const sent: string[] = [];
  const d = { builds, files: () => ({ [C]: file }), tools: { picks: () => null,
    flow: null, jobNumberOf: () => w.job,
    port: () => ({ orders: async () => [C],
      state: async () => ({ step: "hosting" }) }) } as never } as OrderDeps;
  const run = (other?: Deliver) => deliverDue(h as never, {
    ...d, builds, deliver: other ?? (async (i) => {
      const r = await marketingDeliverZip(w.env, agent, { client: C,
        job: i.job, version: i.version, name: "Rimal Cafe", files: SITE,
        reports: reportsFor(), rights: RIGHTS, pageRate: async () => [],
        keep: (name) => { sent.push(name); return name; } });
      return r.ok ? { ok: true } : { ok: false, message: r.message };
    }) });
  const rows = async () => {
    const l = await w.store.list(C, "alarm");
    return l.ok ? l.records.map((x) => x.record).filter((a) =>
      !a.closedAt && JSON.stringify(a).includes("zip-refused")) : [];
  };
  const followUps = async () => {
    const l = await w.store.list(C, "client-followup");
    return l.ok ? l.records.map((x) => x.record.kind) : [];
  };
  return { w, h, file, run, sent, rows, followUps, hosting };
}

it.each(["godaddy", "cloudflare", "other", "cpanel"])(
  "a client hosting at %s gets the zip once and the order is done",
  async (named) => {
    const t = await due(named);
    expect(await t.run()).toEqual([t.w.job]);
    expect(await t.run()).toEqual([]);
    expect(t.sent).toHaveLength(1);
    expect(JSON.parse(fs.readFileSync(t.file, "utf8")).delivered)
      .toBeDefined();
    expect(await t.rows()).toHaveLength(0);
    expect(await t.followUps()).toEqual([]);
    const got = await t.w.store.list(C, "job-delivery");
    expect(got.ok && got.records.map((x) => x.record.host))
      .toEqual([named]);
  });

it("no host yet: the zip and its follow-up, as before", async () => {
  const t = await due("none-yet");
  expect(await t.run()).toEqual([t.w.job]);
  expect(await t.followUps()).toEqual(["no-host-yet"]);
});

it("a host changed after delivery sends no second zip", async () => {
  const t = await due("none-yet");
  await t.run();
  await t.hosting("godaddy");
  expect(await t.run()).toEqual([]);
  expect(t.sent).toHaveLength(1);
});

it("an order held before the update goes out by itself, its row "
  + "closed", async () => {
  const t = await due("godaddy");
  await heldRow(t.h as never, C, `zip-refused ${t.w.job}`, "your website",
    `The zip of ${t.w.job} did not go out.`, "the client named a host",
    t.w.job);
  expect(await t.rows()).toHaveLength(1);
  expect(await t.run()).toEqual([t.w.job]);
  expect(await t.rows()).toHaveLength(0);
});

it("no team row while the address is the client's to name", async () => {
  const t = await due("godaddy");
  const answer = (code?: string) => async () => ({ ok: false,
    message: "not handed over", ...(code ? { code } : {}) });
  await t.run(answer());
  expect(await t.rows()).toHaveLength(1);
  // the address is not known: the wait is the client's, the row goes
  await t.run(answer("origin-unknown"));
  expect(await t.rows()).toHaveLength(0);
  await t.run(answer("origin-unknown"));
  expect(await t.rows()).toHaveLength(0);
  // known, and the files still refused: that is ours again
  await t.run(answer("qa-gate"));
  expect(await t.rows()).toHaveLength(1);
});
