// The zip is handed out only while the approval still matches what is on
// disk, and a web app lacking a launch setting says so as it starts.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { HELD, releaseGate, shownLaunch } from "../src/server/build-gate";
import { launchSettingsMissing } from "../src/server/launch-settings";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stands-"));
const at = path.join(dir, "c-1");
fs.mkdirSync(path.join(at, "build"), { recursive: true });
fs.writeFileSync(path.join(at, "build", "index.html"), "<html></html>");
fs.writeFileSync(path.join(at, "order.json"), JSON.stringify({
  jobNumber: "J-1",
  records: [{ artifact: "website-build", buildDir: "build" }],
  // a build that may leave has passed its page review
  pageReviews: [{ record: "1|build|", outcome: "pass" }] }));
vi.spyOn(console, "error").mockImplementation(() => {});
vi.stubEnv("MARKETING_ORDERS_DIR", dir);
afterAll(() => {
  vi.unstubAllEnvs();
  fs.rmSync(dir, { recursive: true, force: true });
});

const kit = (fingerprint: string) => ({ ports: {
  notify: { put: async () => ({ ok: true }) },
  store: { get: async () => ({ ok: true, record: { kind: "website" } }),
    list: async (_c: string, collection: string) => ({ ok: true,
      records: collection === "job-approval" ? [{ record: { version: 1,
        at: "2026-12-22T09:00:00.000Z", fingerprint } }] : [] }) } } }
) as never;

describe("the release of an approved site", () => {
  it("is held once the site differs from what was approved", async () => {
    expect(await releaseGate(kit("a".repeat(64)), "c-1", "J-1")).toBe(HELD);
  });
  it("goes while the approval stands", async () => {
    const now = await shownLaunch("c-1", "J-1");
    expect(await releaseGate(kit(now!.fingerprint), "c-1", "J-1"))
      .toBeNull();
  });
});

describe("a web app with launches switched on", () => {
  const on = { MARKETING_SITE_STAGING_ACCOUNT_ID: "demo" };
  it("names each setting it lacks", () => {
    expect(launchSettingsMissing(on))
      .toEqual(["SITE_FORM_INBOX", "MARKETING_ORDERS_DIR"]);
    expect(launchSettingsMissing({ ...on, SITE_FORM_INBOX: "a@b.example",
      MARKETING_ORDERS_DIR: "/orders" })).toEqual([]);
  });
  it("asks nothing while launches are off", () => {
    expect(launchSettingsMissing({})).toEqual([]);
  });
});
