// A live scenario of the PDF guide in the delivery zip (LEDGER 4rx,
// 5ei): fictional scratch orders go through the coded delivery flow,
// one client naming a host the guide does not know and one answering
// nothing; each zip is tested and unzipped with the real `unzip` and
// each PDF is read. Nothing is written under jobs/: everything is in a
// temporary folder. The report goes to stdout.
import { execFileSync } from "node:child_process";
import {
  mkdtempSync, readFileSync, readdirSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import {
  marketingBuildZip, marketingDeliverZip, marketingRecordHosting,
  MARKETING_GUIDE_PATHS,
} from "../../src/marketing";
import { pdfText } from "../../../web-read/src/pdf";
import {
  agent, C, client, ready, reportsFor, RIGHTS, SITE, world,
} from "./zip-kit";

const say = (s: string) => process.stdout.write(`${s}\n`);

async function open(zipFile: string, dir: string, label: string) {
  say(execFileSync("unzip", ["-tq", zipFile]).toString().trim());
  execFileSync("unzip", ["-q", zipFile, "-d", dir]);
  say(`${label}: ${readdirSync(path.join(dir, "guide")).join(", ")}`);
  for (const p of MARKETING_GUIDE_PATHS) {
    const got = await pdfText(readFileSync(path.join(dir, p)));
    const text = got.text.replace(/\s+/g, " ");
    say(`  ${p}: ${got.pages} pages, title "${got.title}", names `
      + `Netlify ${text.includes("Netlify")}, cPanel `
      + `${text.includes("cPanel")}, "Zed Cloud" `
      + `${text.includes("Zed Cloud")}`);
    expect(got.pages).toBeGreaterThan(4);
  }
}

async function order(tmp: string, name: string, said?: string) {
  const w = await world(21);
  await ready(w);
  await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
    host: "other", domain: "demo-bakery.ae",
    registrar: "not yet chosen", dnsHolder: "unknown", at: w.now(),
    by: client, ...(said ? { hostedWith: said } : {}) });
  const file = path.join(tmp, `${name}.zip`);
  const d = await marketingDeliverZip(w.env, agent, { client: C,
    job: w.job, version: 1, name: "Rimal Cafe", files: SITE,
    reports: reportsFor(), rights: RIGHTS, pageRate: async () => [],
    keep: (_n, b) => { writeFileSync(file, b); return `d/${name}`; } });
  expect(d.ok ? "" : d.message).toBe("");
  say(`=== ${name}: delivered by marketingDeliverZip ===`);
  await open(file, path.join(tmp, name), name);
}

it("5ei: live scenario: the delivery zips hold the PDF guide", async () => {
  const tmp = mkdtempSync(path.join(tmpdir(), "scenario-guide-"));
  await order(tmp, "unknown-host", "Zed Cloud");
  await order(tmp, "no-answer");
  const file = path.join(tmp, "arabic.zip");
  writeFileSync(file, (await marketingBuildZip("Rimal Cafe", SITE,
    { arabic: true, answer: { hostedWith: "Zed Cloud",
      hasWebsite: true } })).bytes);
  say("=== the same build with every Arabic line written ===");
  await open(file, path.join(tmp, "arabic"), "arabic");
  say(`READY_DIRS ${tmp}`);
}, 120000);
