// Every place that takes a client's words is heard for a refusal of a
// picture, or named here with why it need not be. A new one is found.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const WORDS = new RegExp('(text\\(\\w+, |get\\()"(text|words|message|'
  + 'note|comment|why|say)"');
const HEARD = /\bheard\(|marketingHeardWords|consentProp/;
/** Heard elsewhere, or not a client's words. */
const NAMED: Record<string, string> = {
  "apps/web/src/app/client/chat/actions.ts": "the intake agent declares",
  "apps/web/src/app/client/job/[job]/actions.ts":
    "the adjust and scene agents declare",
  "apps/web/src/app/team/queue/actions.ts": "our team's note",
  "apps/web/src/app/client/tiktok/actions.ts": "`comment` is a tick box",
  "packages/runner/src/intake-scope.ts": "reads the order, not replies",
};

const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = path.join(dir, n);
  return statSync(p).isDirectory() ? files(p) : [p];
});
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const rel = (f: string) => path.relative(ROOT, f);

describe("a client's words are heard", () => {
  const routes = files(path.join(ROOT, "apps/web/src/app")).map(rel)
    .filter((f) => f.endsWith("actions.ts") && WORDS.test(read(f)));
  it.each(routes)("%s", (f) => {
    expect(HEARD.test(read(f)) || f in NAMED, f).toBe(true);
  });
  const agents = files(path.join(ROOT, "packages/runner/src")).map(rel)
    .filter((f) => /i\.turns|state\.turns/.test(read(f)));
  it.each(agents)("%s", (f) => {
    expect(HEARD.test(read(f)) || f in NAMED, f).toBe(true);
  });
  it("finds them", () => expect(routes.length).toBeGreaterThan(8));
});
