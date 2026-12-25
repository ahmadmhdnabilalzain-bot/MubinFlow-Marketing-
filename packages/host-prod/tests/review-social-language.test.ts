// Review of 5bf: a client who answered "English" on the social form has
// answered; the work must start in English.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { briefOfBook } from "../src/social-ports";
import { socialFormRecords, writeSocialForm } from "../src/social-form";
import { CLIENT } from "./kit";
import { world } from "./social-world";

process.env["MARKETING_SERVICE_FOLDER"] = fs.mkdtempSync(
  path.join(os.tmpdir(), "rsl-"));

describe("5bf: English chosen on the form is an answer", () => {
  it("starts the order in English", async () => {
    const w = await world({ pay: true, unasked: true });
    await writeSocialForm(socialFormRecords(w.h)!, CLIENT, w.order, {
      platforms: [{ platform: "instagram", handle: "demo" }],
      goal: "orders", package: 1, languages: ["en"] });
    expect((await briefOfBook(w.h)(CLIENT, w.order)).languages)
      .toEqual(["en"]);
    await w.h.close();
  }, 60_000);
});
