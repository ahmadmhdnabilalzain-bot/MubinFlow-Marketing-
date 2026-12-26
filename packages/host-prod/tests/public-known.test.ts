// LEDGER 5dq, two checks: a contact filed as private goes out nowhere,
// code included; the look-alike check is for words a person reads, so
// shipped code and random ids never stop an honest site.
import { execSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { publicOf } from "../src/public-door";
import { publishSite } from "../src/site-publish";

const ROOT = new URL("../../..", import.meta.url).pathname;
const floor = (o: Record<string, string>) => Object.fromEntries(
  Object.entries(o).map(([k, value]) => [k, { value }]));
const store = (answers: Record<string, string>) => ({
  list: async () => ({ ok: true, records: [{ record: {
    status: "handed-over", floor: floor(answers) } }] }),
  get: async () => ({ ok: true, record: { email: "owner@nakhla.example",
    mobile: "+971559876543" } }),
}) as never;
const contacts = (answers: Record<string, string> = {}) =>
  publicOf(store({ approvals: "ring Sara on 052 222 3333, Villa 14",
    ...answers }), "demo-client");

async function site(files: Record<string, string>,
  answers?: Record<string, string>) {
  const root = fs.mkdtempSync(path.join(tmpdir(), "known-"));
  for (const [n, t] of Object.entries({ "index.html": "<h1>Hi</h1>",
    ...files })) {
    const f = path.join(root, "order/build", n);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, t);
  }
  const allowed = await contacts(answers);
  return () => publishSite(path.join(root, "builds"), "J-1",
    path.join(root, "order"), allowed);
}

describe("a contact filed as private", () => {
  it.each([
    ["a.js", 'const a="0559876543"'], ["a.js", "x(971559876543)"],
    ["a.js", '"055 987-65.43"'], ["a.js", '"٠٥٥ ٩٨٧ ٦٥٤٣"'],
    ["a.js", '"owner\\u0040nakhla.example"'],
    ["a.css", 'a::after{content:"052 222 3333"}'],
    ["index.html", "<script>var t='052-222-3333'</script>"],
    ["index.html", "<style>/* Villa 14 */</style>"],
    ["app.webmanifest", '{"n":"+971 55 987 6543"}'],
  ])("is refused in %s: %s", async (name, text) => {
    expect(await site({ [name]: text })).toThrow("did not call public");
  });
  it("passes once the client calls it public", async () => {
    expect(await site({ "a.js": '"0559876543"' },
      { publicPhone: "055 987 6543" })).not.toThrow();
  });
});

describe("code and ids are not read for look-alikes", () => {
  it("publishes every tracked runtime file", async () => {
    const found = execSync("git ls-files", { cwd: ROOT, maxBuffer: 1e8 })
      .toString().split("\n")
      .filter((f) => /mf-runtime[^/]*\.js$/.test(f));
    expect(found.length).toBeGreaterThan(11);
    for (const f of found) {
      const text = fs.readFileSync(path.join(ROOT, f), "utf8");
      expect(await site({ "mf-runtime.js": text }), f).not.toThrow();
    }
  }, 300_000);
  it("passes 20,000 random ids in a script and on a page", async () => {
    const ids = Array.from({ length: 10000 }, () =>
      `${randomUUID()} ${randomBytes(8).toString("hex")}.png`).join("\n");
    expect(await site({ "ids.js": ids, "ids.json": ids })).not.toThrow();
  });
  it("still reads the words and links of a page", async () => {
    for (const html of ["<p>050 123 4567</p>",
      '<a href="tel:+971501234567">Call</a>',
      '<a href="https://wa.me/971501234567">WhatsApp</a>',
      '<meta name="description" content="Ring 050 123 4567">',
      '<script type="application/ld+json">{"telephone":"0501234567"}'
      + "</script>"]) {
      expect(await site({ "index.html": html }), html)
        .toThrow("phone number");
    }
  });
});
