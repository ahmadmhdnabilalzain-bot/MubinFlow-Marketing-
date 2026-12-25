// A send the spend gate refused went nowhere: it is not one of the two.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { UsageRefusal } from "../../../tools/lib/usage.mjs";
import { limited } from "../src/ask-limit";

it("a refused send leaves both asks to be made", async () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "asks-"));
  const ask = (send: () => Promise<{ ok: boolean }>) =>
    limited({ jobs, url: "u", body: 1 }, send, () => ({ ok: false }));
  const refuse = async (): Promise<{ ok: boolean }> => {
    throw new UsageRefusal("the order's cap is reached");
  };
  for (let i = 0; i < 2; i++) await expect(ask(refuse)).rejects.toThrow(
    "cap is reached");
  expect(await ask(async () => ({ ok: true }))).toEqual({ ok: true });
});
