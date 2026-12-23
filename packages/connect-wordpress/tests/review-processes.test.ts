// Two processes writing one set take turns; every menu and item is
// read, however many pages they fill.
import { describe, expect, it } from "vitest";
import { marketingStoreLedger, marketingMemoryHost }
  from "@payroll/marketing/marketing";
import { fetchHttp, memoryJournal, type Http } from "../src";
import { CLIENT, rec, rig } from "./kit";

describe("two processes applying one set", () => {
  it("set one redirect", async () => {
    const l = marketingStoreLedger(marketingMemoryHost().ports.store);
    const shared = { password: "made up pass word", opts: {
      journal: memoryJournal(),
      ledger: { put: l.put, claim: l.lease } } };
    const fake = { db: new Map([["page:1", rec(1)]]), redirects: [] };
    const a = await rig({ ...shared, fake });
    const b = await rig({ ...shared, fake });
    const p: any = await a.wp.proposeChanges(CLIENT, { changes: [
      { kind: "redirect", from: "/old", to: "/new" }] } as never);
    const y: any = await a.wp.approveSet(CLIENT,
      { set: p.set, by: "owner" } as never);
    const both: any[] = await Promise.all([a, b].map((r) =>
      r.wp.applyChanges(CLIENT, { set: y.set } as never)));
    expect(both.map((x) => x.done)).toEqual([true, true]);
    expect(fake.redirects).toHaveLength(1);
  });
});

describe("menus over more than one page", () => {
  it("are all read, with all their items", async () => {
    const page = (n: number, row: object) => ({ status: 200,
      headers: { "x-wp-totalpages": "2" },
      body: new TextEncoder().encode(JSON.stringify([{ ...row, id: n }])) });
    const http: Http = async (q) => {
      const u = new URL(q.url);
      const n = Number(u.searchParams.get("page") ?? 1);
      if (u.pathname.endsWith("/menus")) return page(n, { name: `M${n}` });
      if (u.pathname.endsWith("/menu-items")) return page(n, {});
      return fetchHttp(q);
    };
    const r = await rig({ opts: { http } });
    const m: any = await r.wp.readMenus(CLIENT);
    expect(m.menus.map((x: any) => x.items.length)).toEqual([2, 2]);
  });
});
