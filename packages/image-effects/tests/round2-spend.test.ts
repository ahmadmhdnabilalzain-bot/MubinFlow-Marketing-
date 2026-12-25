// No money cap stops the source run (LEDGER 4ys), and the spend is
// reported. The provider is a stand-in: nothing is bought.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
// test-only: open the pre-make gate and the judging hold for this run;
// a real run stays held
import "../../../tools/lib/gate-testkit.mjs";
import "../../../tools/lib/open-hold-for-tests.mjs";
// loaded before any stand-in: the door learns which fetch is the network
import "../../../tools/lib/usage.mjs";
// test-only: the written record a paid picture needs (5bq)
import { fileStandIn, standInCalls }
  // @ts-expect-error a plain script without types
  from "../../../tools/lib/prompt-record-testkit.mjs";
// @ts-expect-error a plain script without types
import { main, SOURCES, TAIL } from "../live/sources.mjs";

const real = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = real;
  delete process.env["MF_JOBS_ROOT"];
  vi.restoreAllMocks();
});

it("runs past a dollar already spent, and says what was spent", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "src-spend-"));
  const dir = path.join(tmp, "internal", "INT-image-fx");
  fs.mkdirSync(path.join(dir, "order-file"), { recursive: true });
  fs.writeFileSync(path.join(dir, "order-file", "cap.json"),
    '{"capUsd":1}\n');
  fs.writeFileSync(path.join(dir, "usage.jsonl"), JSON.stringify(
    { job: "INT-image-fx", provider: "fal", costUsd: 5, status: 200 }) + "\n");
  const jpg = path.join(tmp, "in.jpg");
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "color=c=red:s=64x64", "-frames:v", "1", jpg]);
  process.env["MF_JOBS_ROOT"] = tmp;
  const json = (o: object) => new Response(JSON.stringify(o),
    { headers: { "content-type": "application/json" } });
  globalThis.fetch = (async (u: string | URL) => {
    const url = String(u);
    if (url.endsWith("/standard")) {
      return json({ status_url: "https://api.higgsfield.ai/s/1" });
    }
    if (url.endsWith("/s/1")) {
      return json({ status: "completed",
        images: [{ url: "https://cdn.test/a.jpg" }] });
    }
    return new Response(new Uint8Array(fs.readFileSync(jpg)));
  }) as typeof fetch;
  standInCalls(dir);
  const [, , subject] = (SOURCES as string[][])
    .find((s) => s[0] === "portrait")!;
  fileStandIn(subject + TAIL, "higgsfield-ai/soul/v2/standard");
  const said: string[] = [];
  vi.spyOn(console, "log").mockImplementation((m) => said.push(String(m)));
  await main(["portrait"], path.join(tmp, "out"));
  expect(fs.existsSync(path.join(tmp, "out", "portrait.jpg"))).toBe(true);
  expect(said.at(-1)).toMatch(/^spent USD \d+\.\d{4}/);
  expect(fs.existsSync(path.join(dir, "order-file", "cap.json"))).toBe(false);
});
