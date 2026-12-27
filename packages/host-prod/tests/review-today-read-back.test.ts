// The read-back beside the rest of the host: a payment put on the order
// file while the seat is out stays, a confirmation may be taken twice,
// and one client's fault does not stop the next client's order.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readBackStep } from "../src/read-back-order";
import { websiteConfirm, websitePage } from "../src/read-back-website";

const orderDir = (more: object) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rbt-"));
  const file = path.join(dir, "c1", "order.json");
  fs.mkdirSync(path.dirname(file));
  // a named intake must be there to be read
  fs.writeFileSync(path.join(dir, "intake.json"), "{}");
  fs.writeFileSync(file, JSON.stringify({ client: "c1",
    intake: { kind: "chat", file: path.join(dir, "intake.json") },
    ...more }));
  const read = () => JSON.parse(fs.readFileSync(file, "utf8"));
  return { dir, file, read };
};

const free = <T>(fn: () => T) => Promise.resolve(fn());

describe("the website read-back on the order file", () => {
  it("keeps a payment written while the seat was out", async () => {
    const o = orderDir({});
    const seat = async (a: { system: string }) => {
      // asked to take the page, the account manager says so
      if (a.system.includes("Confirm or not")) return { text:
        '{"settled":true,"words":"I take the page."}' };
      fs.writeFileSync(o.file, JSON.stringify({ ...o.read(),
        payments: [{ event: { id: "e1" } }] }));
      return { text: '{"summary":{"en":"","ar":""},"facts":{}}' };
    };
    await websitePage({ dir: o.dir, client: "c1", seat, under: free,
      corrections: [], at: "2026-12-07T09:00:00.000Z" });
    expect(o.read().payments).toEqual([{ event: { id: "e1" } }]);
    expect(o.read().readBack).toBeDefined();
  });

  it("takes a confirmation already on file without failing", async () => {
    const o = orderDir({ readBack: { status: "confirmed" } });
    await expect(websiteConfirm(o.dir, "c1", "confirm", "u1", free))
      .resolves.toBeUndefined();
  });
});

describe("the read-back step", () => {
  it("goes on to the next client after one fails", async () => {
    const asked: string[] = [];
    const h = { time: { iso: () => "2026-01-01T00:00:00Z" },
      db: { query: async (sql: string) => ({
        rows: sql.startsWith("select") ? [] : [{}] }) },
      ports: { store: {
        operatorViewClientIds: async () => ({ ok: true,
          clients: ["a", "b"] }),
        list: async () => ({ ok: true,
          records: [{ record: { order: "o1" } }] }),
        get: async () => ({ ok: true,
          record: { service: "logo-identity", state: "paid" } }) } } };
    const step = readBackStep(h as never, { page: async (p) => {
      asked.push(p.client);
      if (p.client === "a") throw new Error("seat down");
      return null;
    } });
    await expect(step.run()).rejects.toThrow("a: seat down");
    expect(asked).toEqual(["a", "b"]);
  });
});
