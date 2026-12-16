// Runs the survey's logo detection for real, with the local browser,
// against the home pages of live public UAE business sites; files the
// hints and the study's logoFound per domain (no cost).
//   cd packages/site-look && HTTPS_PROXY=... node --import tsx \
//     ../../lab/w-intake-chat/logo-detect.ts domain1 domain2 ...
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSiteLook } from "../../packages/site-look/src/look";
import {
  marketingLogoFound,
} from "../../packages/marketing/src/marketing";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const none = async () => ({ ok: false as const, code: "invalid-input",
  message: "no files in this run" });
const files = { put: none, read: none, publicAddress: none,
  remove: none } as never;
const proxy = process.env["HTTPS_PROXY"] ?? process.env["https_proxy"];
const port = createSiteLook({ files, seconds: 45,
  ...(proxy ? { upstream: proxy } : {}) });
const rows: string[] = ["# Logo detection on live sites", "",
  "Run on 16 Dec 2026 with the local Chromium, the cheap read of "
  + "`packages/site-look`, the home page of each site, no cost.", ""];
for (const domain of process.argv.slice(2)) {
  const host = domain.replace(/^www\./, "");
  const r: any = await port.read("lab", { allowed: [host, `www.${host}`],
    addresses: [`https://${domain}/`] });
  const one = r.ok ? r.reads[0] : undefined;
  rows.push(`## ${domain}`, "");
  if (!one || !one.read) {
    rows.push(`- not read: ${one?.refused ?? r.message}`, "");
    continue;
  }
  const f = marketingLogoFound(one.read);
  rows.push(`- logoFound: ${f.logoFound}${f.logoUrl ? ` (${f.logoUrl})`
    : ""}`, ...(one.read.logos as { hint: string; address: string }[])
    .map((l) => `- hint ${l.hint}: ${l.address}`),
  ...(one.read.logos.length === 0 ? ["- no hint"] : []), "");
}
writeFileSync(path.join(HERE, "live", "logo-detect.md"), rows.join("\n"));
console.log(rows.join("\n"));
