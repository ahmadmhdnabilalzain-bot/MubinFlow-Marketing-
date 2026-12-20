import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  confirmSign, confirmView,
} from "../src/server/data/mine-order-confirm";
import { CLIENT, jobWorld } from "./job-world";

// LEDGER 4te: the owner signs the brief and confirms the page in the
// app, by the typed word, on a copy of the real order. Only the
// client's owner signs; a member reads; the flow judges the word.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
let dir: string;
const REAL = path.resolve(__dirname, "../../../jobs/mubinflow-ae-site");
const ORDER = "mubinflow-ae-site";

beforeAll(async () => {
  w = await jobWorld();
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "oc-"));
  const home = path.join(dir, CLIENT);
  fs.cpSync(REAL, home, { recursive: true });
  const f = path.join(home, "order.json");
  const o = JSON.parse(fs.readFileSync(f, "utf8"));
  o.awaiting = (o.awaiting ?? []).map((a: { doc: string }) => ({ ...a,
    doc: a.doc.replace(/^jobs\/mubinflow-ae-site\//, `${home}/`) }));
  fs.writeFileSync(f, JSON.stringify(o, null, 2));
  process.env["MARKETING_ORDERS_DIR"] = dir;
  process.env["MARKETING_REPO_ROOT"] = path.resolve(__dirname, "../../..");
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the owner's card on an order", () => {
  it("shows the brief first, to the owner and to a member", async () => {
    for (const seat of [w.owner, w.member]) {
      const r = await confirmView(seat, CLIENT, ORDER);
      expect(r).toMatchObject({ ok: true, value: { next: "sign-brief",
        brief: { version: 6 }, readBack: null } });
    }
  });
  it("refuses another order and the operator", async () => {
    expect(await confirmView(w.owner, CLIENT, "ord-other"))
      .toMatchObject({ ok: false, code: "not-found" });
    expect((await confirmView(w.operator, "someone-else", ORDER)).ok)
      .toBe(false);
  });
  it("a member cannot sign; a wrong word signs nothing", async () => {
    expect((await confirmSign(w.member, CLIENT, ORDER, "brief",
      "Confirmed")).ok).toBe(false);
    expect(await confirmSign(w.owner, CLIENT, ORDER, "brief", "banana"))
      .toMatchObject({ ok: false, code: "wrong-word" });
    const v = await confirmView(w.owner, CLIENT, ORDER);
    expect(v.ok && v.value.next).toBe("sign-brief");
  });
  it("the page cannot be confirmed before the brief", async () => {
    expect(await confirmSign(w.owner, CLIENT, ORDER, "readback",
      "Confirmed")).toMatchObject({ ok: false, code: "not-ready" });
  });
  it("the owner's word signs the brief; the history is logged", async () => {
    const r = await confirmSign(w.owner, CLIENT, ORDER, "brief",
      "Confirmed");
    expect(r).toEqual({ ok: true, value: true });
    const v = await confirmView(w.owner, CLIENT, ORDER);
    expect(v.ok && v.value.next).toBe("readback-pending");
    const log = fs.readFileSync(path.join(dir, CLIENT,
      "order.json.store", "store", `${ORDER}.jsonl`), "utf8");
    expect(log).toMatch(/approved client-brief/);
  });
});
