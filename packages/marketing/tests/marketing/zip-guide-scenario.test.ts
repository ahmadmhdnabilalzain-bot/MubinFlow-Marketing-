// A live scenario of the set-up guide in the delivery zip (LEDGER
// 4rx): a fictional scratch order for a client with no host goes
// through the coded delivery flow; the zip is unzipped with the real
// `unzip`; every guide page is opened and read; every internal link
// is followed. Nothing is written under jobs/: everything is in a
// temporary folder. The report goes to stdout.
import { execFileSync } from "node:child_process";
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  statSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import {
  marketingDeliverZip, marketingGuideFiles, marketingZip,
  marketingRecordHosting,
  MARKETING_GUIDE_PATHS,
} from "../../src/marketing";
import {
  agent, C, client, ready, reportsFor, RIGHTS, SITE, world, PACK,
} from "./zip-kit";

const say = (s: string) => process.stdout.write(`${s}\n`);
const walk = (dir: string, rel = ""): string[] => readdirSync(
  path.join(dir, rel)).sort().flatMap((n) => {
  const p = path.join(rel, n);
  return statSync(path.join(dir, p)).isDirectory() ? walk(dir, p)
    : [p.split(path.sep).join("/")];
});

function check(dir: string, label: string) {
  const pages = walk(dir).filter((f) => f.startsWith("guide/"));
  let links = 0, external = 0, broken: string[] = [];
  for (const f of pages) {
    const html = readFileSync(path.join(dir, f), "utf8");
    const title = /<title>(.*?)<\/title>/.exec(html)?.[1] ?? "";
    const head = /<html lang="(\w+)" dir="(\w+)">/.exec(html);
    if (!title || !head || !/<h1>/.test(html)) broken.push(`${f}: shape`);
    for (const m of html.matchAll(/href="([^"]*)"/g)) {
      const href = m[1] ?? "";
      if (href.startsWith("https://")) { external++; continue; }
      links++;
      const [file, hash] = href.split("#");
      const to = file ? path.posix.normalize(path.posix.join(
        path.posix.dirname(f), file)) : f;
      const body = file ? path.join(dir, to) : path.join(dir, f);
      if (!existsSync(body)) { broken.push(`${f} -> ${href}`); continue; }
      if (hash && !readFileSync(body, "utf8").includes(`id="${hash}"`)) {
        broken.push(`${f} -> ${href} (no such place)`);
      }
    }
  }
  say(`${label}: ${pages.length} guide pages opened, ${links} internal `
    + `links followed, ${external} links to provider help pages `
    + `(not followed offline), ${broken.length} broken`);
  expect(broken).toEqual([]);
  return pages;
}

it("4rx: live scenario: a no-host delivery is a pack, "
  + "and the guide pages resolve", async () => {
  const tmp = mkdtempSync(path.join(tmpdir(), "scenario-4rx-"));
  const out = path.join(tmp, "delivered");
  mkdirSync(out);
  const w = await world(21);
  await ready(w);
  await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
    host: "none-yet",
    domain: "demo-bakery.ae",
    registrar: "not yet chosen", dnsHolder: "unknown",
    at: w.now(), by: client });
  const d = await marketingDeliverZip(w.env, agent, { client: C,
    job: w.job, version: 1, name: "Rimal Cafe", files: SITE,
    reports: reportsFor(), pack: PACK, rights: RIGHTS,
    pageRate: async () => [],
    keep: (n, b) => { writeFileSync(path.join(out, n), b);
      return path.join("delivered", n); } });
  expect(d.ok ? "" : d.message).toBe("");
  const zipFile = path.join(out, `${w.job}-v1.zip`);
  say("=== DELIVERY (coded flow: marketingDeliverZip) ===");
  say(`zip: ${path.basename(zipFile)}, ${statSync(zipFile).size} bytes`);
  say(execFileSync("unzip", ["-tq", zipFile]).toString().trim());
  const dir = path.join(tmp, "unzipped");
  execFileSync("unzip", ["-q", zipFile, "-d", dir]);
  const all = walk(dir);
  say("=== FILE LIST ===");
  for (const f of all) say(`${f}  (${statSync(path.join(dir, f)).size} bytes)`);
  expect(all.sort()).toEqual(["README.txt", "hosting-en.pdf",
    "reports/LICENCE.txt", "reports/audit-ai-visibility-schema.md",
    "reports/scan-report.md", "website.zip"]);
  say("=== THE GUIDE'S OWN PAGES, LINKS RESOLVE ===");
  const en = path.join(tmp, "guide-en"), f1 = path.join(tmp, "en.zip");
  writeFileSync(f1, marketingZip(marketingGuideFiles()));
  execFileSync("unzip", ["-q", f1, "-d", en]);
  for (const p of MARKETING_GUIDE_PATHS) {
    expect(existsSync(path.join(en, p)), p).toBe(true);
  }
  check(en, "as written");
  say("=== THE SAME ZIP WITH THE ARABIC PAGES WRITTEN IN ARABIC ===");
  const ar = path.join(tmp, "unzipped-ar");
  const f2 = path.join(tmp, "ar.zip");
  writeFileSync(f2, marketingZip(marketingGuideFiles({ arabic: true })));
  execFileSync("unzip", ["-q", f2, "-d", ar]);
  check(ar, "arabic written");
  const rtl = walk(ar).filter((f) => f.startsWith("guide/ar/")
    && readFileSync(path.join(ar, f), "utf8").includes('dir="rtl"'));
  expect(rtl.length).toBeGreaterThan(0);
  say(`right-to-left Arabic pages: ${rtl.length} of ${walk(ar).filter(
    (f) => f.startsWith("guide/ar/")).length}`);
  say(`READY_DIRS ${en} ${ar}`);
  writeFileSync(path.join(tmp, "dirs.txt"), `${en}\n${ar}\n`);
}, 120000);
