// The order file while the database is being asked: a payment put on it
// meanwhile (by another process) stays on it.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { briefOnOrder, namesOnOrder } from "../src/order-inputs";

function order() {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "of-")),
    "order.json");
  fs.writeFileSync(file, "{}");
  const read = () => JSON.parse(fs.readFileSync(file, "utf8"));
  const pay = () => fs.writeFileSync(file,
    JSON.stringify({ ...read(), payments: ["e1"] }));
  return { file, read, pay };
}

describe("writes to the order file that wait on the database", () => {
  it("keeps the payment while the trade name is read", async () => {
    const o = order();
    const h = { ports: { store: { get: async () => {
      o.pay();
      return { ok: true, record: { business: "Demo" } };
    } } } };
    await namesOnOrder(h as never, "c1", o.file);
    expect(o.read()).toMatchObject({ payments: ["e1"],
      names: { en: "Demo" } });
  });

  it("keeps the payment while the signed brief is read", async () => {
    const o = order();
    const h = { ports: { store: { list: async () => {
      o.pay();
      return { ok: true, records: [{ record: { jobNumber: "J1",
        envelope: { artifact: "client-brief", status: "signed-off",
          clientApproval: {}, version: 1 } } }] };
    } } } };
    await briefOnOrder(h as never, "c1", "J1", o.file);
    expect(o.read().payments).toEqual(["e1"]);
    expect(o.read().records).toHaveLength(1);
  });
});
