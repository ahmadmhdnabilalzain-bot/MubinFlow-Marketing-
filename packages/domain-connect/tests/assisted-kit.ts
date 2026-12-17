// Helpers for the assisted-path tests (LEDGER 4np): a job in the
// memory host, and a fake page that "renders" what is typed into it,
// so a test can see whether a picture, a log or a ticket holds the
// client's password.
import {
  marketingMemoryHost, marketingOpenJob,
} from "@payroll/marketing/marketing";
import type { AssistedPage, PageRow } from "../src/assisted-page";
import { NOW } from "./kit";

export const C = "demo-bakery", D = "client-site.ae";
export const USER = "baker@example.test", PASS = "Hunter2-Zebra!pass";
export const CODE = "482913";
export const RECS = [
  { type: "A" as const, name: "@", value: "192.0.2.10", ttl: 3600 },
  { type: "CNAME" as const, name: "www", value: "site.host.test",
    ttl: 3600 }];

export async function world(at: () => string = () => NOW.toISOString()) {
  const h = marketingMemoryHost({ start: NOW.toISOString() });
  const { store, secrets } = h.ports;
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 3, owner: C, at: at() });
  await store.create(C, "client-file", { client: C, number: "C-0003",
    strict: true, createdAt: at() });
  const j = await marketingOpenJob({ store, now: at }, { client: C,
    kind: "website", title: "Site",
    by: { kind: "agent", id: "account-manager" } });
  const job = j.ok ? j.job.number : "";
  const deps = (now: Date = NOW) => ({ env: { store, now: at }, secrets,
    adapter: h.capabilities.adapter, now });
  return { h, store, secrets, job, deps };
}

export type FakeOpts = {
  wantsCode?: boolean; failFillWith?: string; leaveOn?: string;
  /** The planted fault: pictures that show typed fields. */
  unmasked?: boolean; wrongRows?: boolean;
};
export type FakePage = AssistedPage & { calls: string[];
  shots: Uint8Array[]; closed: boolean; typed: string[] };

/** A page that remembers calls; its pictures hold the typed values
 * unless they are masked, as a real unmasked picture would. */
export function fakePage(start: string, o: FakeOpts = {}): FakePage {
  let url = start; const typed: string[] = [];
  const calls: string[] = []; const shots: Uint8Array[] = [];
  const rows: PageRow[] = [];
  const f: FakePage = { calls, shots, typed, closed: false,
    goto: async (u) => { url = u; calls.push(`goto ${u}`); },
    url: () => url,
    signIn: async (u, p) => { typed.push(u, p); calls.push("signIn"); },
    wantsCode: async () => o.wantsCode === true,
    enterCode: async (c) => { typed.push(c); calls.push("code"); },
    click: async (l) => {
      calls.push(`click ${l}`);
      if (o.leaveOn) url = o.leaveOn;
    },
    openDomain: async (d) => { calls.push(`open ${d}`); },
    choose: async (l, v) => { calls.push(`choose ${l}=${v}`); },
    fill: async (l, v) => {
      if (o.failFillWith) throw new Error(`could not fill ${o.failFillWith}`);
      calls.push(`fill ${l}`); typed.push(v);
      if (l === "Name") rows.push({ type: "A", name: v, value: "" });
    },
    dnsOnly: async () => { calls.push("dnsOnly"); },
    rows: async () => o.wrongRows ? [] : [
      { type: "A", name: "@", value: "192.0.2.10" },
      { type: "CNAME", name: "www", value: "site.host.test" }],
    screenshot: async (opts) => {
      const b = new TextEncoder().encode(opts.mask && !o.unmasked
        ? "PNG[masked]" : `PNG[${typed.join("|")}]`);
      shots.push(b); return b;
    },
    close: async () => { f.closed = true; } };
  return f;
}
