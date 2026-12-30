// One real reading, off unless MARKETING_READER_LIVE=1: the made-up
// licence picture is drawn, shown to the signed-in model client, and
// every field it returns is set against the truth. The picture and
// the output go outside the repository.
import { mkdtempSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createIntakeReader } from "../src/reader";
import { sdkSee } from "../src/sdk-see";
import type { FileRecord } from "../src/types";
import { LICENCE_HTML, TRUTH } from "./licence-page";

const LIVE = process.env["MARKETING_READER_LIVE"] === "1";
const PW = process.env["MARKETING_READER_PLAYWRIGHT"]
  ?? "/opt/node-tools/node_modules/playwright";

async function draw(out: string): Promise<Uint8Array> {
  const { chromium } = createRequire(import.meta.url)(PW);
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1000, height: 700 },
    deviceScaleFactor: 1 });
  await page.setContent(LICENCE_HTML);
  const file = path.join(out, "licence.png");
  await page.screenshot({ path: file, type: "png" });
  await b.close();
  return new Uint8Array((await import("node:fs")).readFileSync(file));
}

describe.skipIf(!LIVE)("live: the made-up licence picture", () => {
  it("reads it and reports each field against the truth", async () => {
    const out = mkdtempSync(path.join(tmpdir(), "reader-live-"));
    const bytes = await draw(out);
    const got: FileRecord[] = [];
    const { reader } = createIntakeReader({ see: sdkSee(),
      sink: { file: (r) => { got.push(r); } } });
    const r = await reader({ client: "demo", bytes, extension: "png",
      purpose: "licence" });
    writeFileSync(path.join(out, "result.json"),
      JSON.stringify({ r, record: got[0], truth: TRUTH }, null, 2));
    console.log(`live output: ${out}`);
    console.log(JSON.stringify({ r, record: got[0] }, null, 2));
    expect(r.ok).toBe(true);
  }, 300_000);
});
