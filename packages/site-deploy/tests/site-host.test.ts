// The site host's address has one name and one reader.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { expect, it } from "vitest";
import { siteHostIp } from "../src";

const root = path.resolve(import.meta.dirname, "../../..");

it("reads MARKETING_SITE_HOST_IP alone", () => {
  expect(siteHostIp({ MARKETING_SITE_HOST_IP: "192.0.2.7" }))
    .toBe("192.0.2.7");
  expect(siteHostIp({ MARKETING_HOST_IP: "192.0.2.7" })).toBeUndefined();
});

it("no code, setting or guide names the old one", () => {
  // git grep exits 1 where nothing is found
  const found = spawnSync("git", ["grep", "-l", "MARKETING_HOST_IP", "--",
    "apps", "packages", "tools", "docs/deploy", ":!*site-host.test.ts"],
  { cwd: root, encoding: "utf8" });
  expect([found.status, found.stdout]).toEqual([1, ""]);
});
