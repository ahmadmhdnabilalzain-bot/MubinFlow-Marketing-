// The live check asks for all six security headers on every page.
import { describe, expect, it } from "vitest";
import { pageChecks } from "../src/launch/checks";
import type { Http } from "../src/http";

const SIX = ["strict-transport-security", "x-content-type-options",
  "referrer-policy", "permissions-policy", "x-frame-options",
  "content-security-policy"];

const faultsWithout = async (missing: string) => {
  const headers = Object.fromEntries(SIX.filter((h) => h !== missing)
    .map((h) => [h, "set"]));
  const http = (async () => ({ status: 200, headers,
    body: new TextEncoder().encode("") })) as unknown as Http;
  return pageChecks(http, { base: "https://a.example", login: undefined,
    files: [{ path: "index.html", bytes: new Uint8Array() }] });
};

describe("the headers the live check asks for", () => {
  it.each(SIX)("says when %s is missing", async (header) => {
    expect((await faultsWithout(header)).join()).toContain(
      `/ lacks the header ${header}`);
  });
});
