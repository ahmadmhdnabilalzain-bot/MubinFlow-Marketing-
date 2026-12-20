import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const here = path.dirname(new URL(import.meta.url).pathname);
const dirs = [path.join(here, "../src"),
  path.join(here, "../../site-deploy/src")];

describe("no code path sends work to an operator", () => {
  it("no source of the service or of site deploy names one", () => {
    const hits: string[] = [];
    for (const d of dirs) {
      for (const f of readdirSync(d, { recursive: true }) as string[]) {
        if (!f.endsWith(".ts")) continue;
        const t = readFileSync(path.join(d, f), "utf8");
        if (/kind:\s*"operator"|"operator-advice"|"operator"\s*[|\]),]/
          .test(t)) hits.push(f);
      }
    }
    expect(hits).toEqual([]);
  });
});
