// One Meta Graph API version serves every package: it is written once.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MARKETING_META_GRAPH_VERSION } from
  "@payroll/contract/meta-graph-version";
import { metaRequest } from "../src";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const ONCE = "contract/src/meta-graph-version.ts";

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.tsx?$/.test(n) ? [p] : [];
  });
}

describe("the Meta Graph API version", () => {
  it("is written in one file only", () => {
    const written = readdirSync(ROOT).flatMap((pkg) => {
      try { return sources(join(ROOT, pkg, "src")); } catch { return []; }
    }).filter((f) => /["'`/]v[12]\d\.0\b/.test(readFileSync(f, "utf8")))
      .map((f) => f.slice(ROOT.length));
    expect(written).toEqual([ONCE]);
  });
  it("is the one the conversion events are sent to", () => {
    const ok = "granted" as const;
    const { url } = metaRequest([], { ad_storage: ok, ad_user_data: ok,
      analytics_storage: ok, ad_personalization: ok }, { pixelId: "1" });
    expect(url).toContain(`/${MARKETING_META_GRAPH_VERSION}/`);
  });
});
