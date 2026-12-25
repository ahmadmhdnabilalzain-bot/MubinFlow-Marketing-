// 5bf: an order with no signup record has no language answer either; it
// holds and asks, it does not fall to English.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { briefOfBook } from "../src/social-ports";
import { CLIENT } from "./kit";
import { world } from "./social-world";

process.env["MARKETING_SERVICE_FOLDER"] = fs.mkdtempSync(
  path.join(os.tmpdir(), "rsu-"));

describe("5bf: no signup record is not an answer", () => {
  it("holds the order and says to ask", async () => {
    const w = await world({ pay: true, unasked: true });
    const get = w.h.ports.store.get.bind(w.h.ports.store);
    w.h.ports.store.get = (async (c: string, kind: string, id: string) =>
      kind === "signup-order" ? { ok: false, code: "not-found",
        message: "none" } : get(c as never, kind as never, id)) as never;
    await expect(briefOfBook(w.h)(CLIENT, w.order))
      .rejects.toThrow(/ask before any work/);
    await w.h.close();
  }, 60_000);
});
