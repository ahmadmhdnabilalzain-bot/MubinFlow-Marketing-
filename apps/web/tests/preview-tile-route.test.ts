// The preview tile route answers 401 without a token and 200 with one,
// and never imports a value from a "use client" file (that made it 500).
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { signPreviewLink } from "../src/lib/preview-link";

const KEY = "tile-route-test-key", JOB = "job-1", CLIENT = "kestrel-bakery";
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: CLIENT }) }));

function folder() {
  const dir = mkdtempSync(join(tmpdir(), "tile-"));
  mkdirSync(join(dir, CLIENT, JOB), { recursive: true });
  const cv = createCanvas(80, 60);
  cv.getContext("2d").fillRect(0, 0, 80, 60);
  writeFileSync(join(dir, CLIENT, JOB, "preview.jpg"),
    cv.toBuffer("image/jpeg"));
  process.env.MARKETING_PREVIEW_FOLDER = dir;
  process.env.MARKETING_PREVIEW_KEY = KEY;
}
async function get(headers: Record<string, string>) {
  const { GET } = await import("../src/app/client/preview/[job]/tile/route");
  const req = new NextRequest(`http://x/client/preview/${JOB}/tile?i=0`,
    { headers });
  return GET(req as never, { params: Promise.resolve({ job: JOB }) });
}

// no sign-up order stands behind this job: nothing waits for payment
vi.mock("../src/server/host", () => ({ kit: async () => ({ ports: {
  store: { get: async () => ({ ok: false }),
    list: async () => ({ ok: true, records: [] }) } } }) }));
vi.mock("../src/server/data/mine-concepts", () => ({
  orderOfJob: async () => null }));

describe("the preview tile route", () => {
  it("answers 401 without a token and 200 with a good one", async () => {
    folder();
    expect((await get({})).status).toBe(401);
    const token = signPreviewLink(KEY, JOB, Date.now());
    const ok = await get({ "x-preview-token": token });
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toBe("image/jpeg");
  });
  it("answers 403 to a token that is wrong", async () => {
    folder();
    expect((await get({ "x-preview-token": "1.bad" })).status).toBe(403);
  });
  it("takes the header's name from a plain module, not a client file",
    () => {
      const src = readFileSync(new URL(
        "../src/app/client/preview/[job]/tile/route.ts", import.meta.url),
      "utf8");
      expect(src).not.toContain("components/client/preview-viewer");
    });
});
