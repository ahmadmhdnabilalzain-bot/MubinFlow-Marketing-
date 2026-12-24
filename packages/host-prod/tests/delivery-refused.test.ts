// A delivery that cannot go out is told to our team once, and holds
// back no other client's.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { deliverDue, type OrderDeps } from "../src/runner-orders";

vi.spyOn(console, "warn").mockImplementation(() => {});
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "due-"));

function world(clients: string[], page: (c: string) => string) {
  const builds = tmp(), told: string[] = [], keys = new Set<string>();
  const dirs = new Map(clients.map((c) => [c, tmp()]));
  for (const [c, d] of dirs) {
    fs.writeFileSync(path.join(d, "order.json"), "{}");
    fs.mkdirSync(path.join(d, "build"));
    fs.writeFileSync(path.join(d, "build", page(c)), "x");
  }
  const tools = { picks: () => null, flow: null,
    jobNumberOf: (f: string) => `J-${clients.find((c) =>
      f.startsWith(dirs.get(c)!))}`,
    port: (c: string) => ({ orders: async () => [c],
      state: async () => ({ step: "hosting" }) }) };
  const h = { time: { iso: () => "" }, db: { query: async (q: string,
    p: string[]) => {
    if (q.startsWith("select")) {
      return { rows: keys.has(p[0]!) ? [{}] : [] };
    }
    // the order's lock: always free here
    if (p[0]!.startsWith("svc/")) return { rows: [{}] };
    const rows = keys.has(p[0]!) ? [] : [{}];
    keys.add(p[0]!);
    return { rows };
  } }, ports: { store: {
    operatorViewClientIds: async () => ({ ok: true, clients }),
    list: async () => ({ ok: true, records: [] }) },
  notify: { put: async (c: string) => { told.push(c); } } } };
  const d = { tools: tools as never, builds, files: (c: string) =>
    ({ [c]: path.join(dirs.get(c)!, "order.json") }) } as OrderDeps;
  return { h: h as never, d, builds, told };
}

describe("a delivery that cannot go out", () => {
  it("is told to our team once when refused", async () => {
    const w = world(["a"], () => "index.html");
    const d = { ...w.d, builds: w.builds,
      deliver: async () => ({ ok: false }) };
    await deliverDue(w.h, d);
    await deliverDue(w.h, d);
    expect(w.told).toEqual(["a"]);
  });
  it("does not stop the next client's when its build will not publish",
    async () => {
      const w = world(["a", "b"], (c) => c === "a" ? "x.css"
        : "index.html");
      const sent = await deliverDue(w.h, { ...w.d, builds: w.builds,
        deliver: async () => ({ ok: true }) });
      expect(sent).toEqual(["J-b"]);
      expect(w.told).toEqual(["a"]);
    });
  it("does not pay to review the same refused files twice", async () => {
    const w = world(["a"], () => "index.html");
    const seen: string[] = [];
    const d = { ...w.d, builds: w.builds, deliver: async (
      i: { order: string }) => {
      seen.push(path.basename(i.order));
      return { ok: false, code: "look-gate" };
    } };
    await deliverDue(w.h, d);
    await deliverDue(w.h, d);
    expect(seen).toEqual(["order.json"]);
  });
  it("says on the order file that the files were handed over", async () => {
    const w = world(["a"], () => "index.html");
    await deliverDue(w.h, { ...w.d, builds: w.builds,
      deliver: async () => ({ ok: true }) });
    const file = w.d.files("a")["a"]!;
    expect(JSON.parse(fs.readFileSync(file, "utf8")).delivered)
      .toEqual({ at: "" });
  });
});
