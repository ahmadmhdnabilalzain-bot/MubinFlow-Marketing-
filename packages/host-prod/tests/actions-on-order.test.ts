// The site makers read the visitor actions from the order file alone.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { actionsOnOrder } from "../src/order-inputs";

const PAIRS = [{ action: "Book a visit", target: "0501234567" }];

describe("actions on the order", () => {
  const made = (signed: object) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "act-"));
    const file = path.join(dir, "order.json");
    fs.writeFileSync(file, "{\"orderId\":\"o-1\"}");
    fs.writeFileSync(path.join(dir, "signed-intake.json"),
      JSON.stringify(signed));
    actionsOnOrder(file);
    return JSON.parse(fs.readFileSync(file, "utf8")) as object;
  };
  it("are the signed pairs", () => {
    expect(made({ actions: PAIRS })).toEqual({ orderId: "o-1",
      actions: PAIRS });
  });
  it("are absent, never made up, where none were signed", () => {
    expect(made({})).toEqual({ orderId: "o-1" });
  });
});
