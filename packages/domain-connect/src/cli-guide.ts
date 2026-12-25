// The guide commands of tools/domain-connect.mjs: print a guide, print
// the screens manifest, or build a draft guide from a provider's help
// pages (read with tools/web.mjs). Drafts are saved unchecked.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  marketingDraftGuide, marketingDraftToJson, type HelpPage,
} from "./guide-draft";
import { marketingScreensManifest, marketingSetupGuide } from "./guide";
import { maskedPictures } from "./guide-pictures";
import { marketingHostingPack } from "./hosting";
import type { FilesHost } from "./hosting-types";
import type { GuideRecord, Lang } from "./guide-types";

const ROOT = new URL("../../../", import.meta.url).pathname;

export function readPage(url: string): HelpPage {
  const r = spawnSync(process.execPath, ["--no-warnings",
    `${ROOT}tools/web.mjs`, "read", url, "--json"], { encoding: "utf8",
    env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  const start = r.stdout.indexOf("{");
  if (r.status !== 0 || start < 0) throw new Error(`could not read ${url}`);
  const j = JSON.parse(r.stdout.slice(start)) as { markdown: string };
  return { url, markdown: j.markdown };
}

export function guideCommand(cmd: string, a: string[], f: Map<string, string>) {
  if (cmd === "screens") return marketingScreensManifest();
  if (cmd === "guide-build") {
    const [id, name, ...urls] = a;
    if (!id || !name || urls.length === 0) throw new Error("guide-build "
      + "<id> <name> <help-page-url>...");
    const g = marketingDraftGuide(id, name, urls.map(readPage),
      new Date().toISOString().slice(0, 10));
    const dir = `${ROOT}packages/domain-connect/guides`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/${id}.draft.json`, marketingDraftToJson(g));
    return `draft saved: ${id}.draft.json (unchecked, ${g.steps.length} steps)`;
  }
  const [provider, domain] = a;
  if (!provider || !domain) throw new Error("guide <provider> <domain>");
  const recs: GuideRecord[] = [
    { type: "A", name: "@", value: need(f, "ip"), ttl: 14400 },
    { type: "CNAME", name: "www", value: need(f, "cname"), ttl: 14400 }];
  const ns = f.get("ns")?.split(",");
  const r = marketingSetupGuide(provider, domain, recs,
    (f.get("lang") ?? "en") as Lang, ns ? { nameServers: ns } : {});
  return r.ok ? r.html : JSON.stringify(r);
}

const need = (f: Map<string, string>, k: string) => {
  const v = f.get(k);
  if (!v) throw new Error(`--${k} is needed`);
  return v;
};

type Media = {
  maskScreens: (a: { from?: string; spec: unknown; out: string }) =>
    Promise<string[]>;
  printPdf: (html: string, file: string) => Promise<void>;
};
const media = async (): Promise<Media> =>
  await import(`${ROOT}tools/lib/guide-media.mjs`) as Media;
const SCREENS = `${ROOT}packages/domain-connect/screens`;

/** `mask [--from dir]` and `guide-pdf [--out dir]`: pictures and PDFs. */
export async function mediaCommand(cmd: string, f: Map<string, string>) {
  const m = await media();
  if (cmd === "mask") {
    const spec = JSON.parse(readFileSync(`${SCREENS}/masks.json`, "utf8"));
    const from = f.get("from");
    const done = await m.maskScreens({ ...(from ? { from } : {}), spec,
      out: `${SCREENS}/masked` });
    return `masked ${done.length} screens`;
  }
  const out = f.get("out") ?? `${ROOT}lab/w-guide-pdf/pdf`;
  mkdirSync(out, { recursive: true });
  const recs: GuideRecord[] = [
    { type: "A", name: "@", value: f.get("ip") ?? "192.0.2.10", ttl: 14400 },
    { type: "CNAME", name: "www", value: f.get("cname") ?? "site.example.net",
      ttl: 14400 }];
  const made: string[] = [];
  for (const id of ["cloudflare", "godaddy", "tasjeel"]) {
    for (const lang of ["en", "ar"] as const) {
      const r = marketingSetupGuide(id, f.get("domain") ?? "yourdomain.ae",
        recs, lang, { pictures: maskedPictures() });
      if (!r.ok) throw new Error(r.refusal);
      const file = `${out}/${id}-${r.lang}.pdf`;
      await m.printPdf(r.html, file);
      made.push(file);
    }
  }
  return made.join("\n");
}

const FONT = `${ROOT}skills/web-developer/templates/spatial-starter/`
  + "public/fonts/arabic-variable.woff2";

/** `hosting-pdf <domain> --client n --company c --files f --zip z
 * [--ip a] [--ns a,b] [--out dir] [--draft]`: the client's PDFs. */
export async function hostingCommand(domain: string,
  f: Map<string, string>, draft: boolean) {
  const m = await media();
  const files = need(f, "files");
  if (!["cpanel", "hostinger", "cloudflare-pages", "other"]
    .includes(files)) throw new Error(`unknown --files ${files}`);
  const ip = f.get("ip");
  const ns = f.get("ns")?.split(",");
  const input = { client: need(f, "client"), domain,
    company: need(f, "company"), files: files as FilesHost,
    zip: f.get("zip") ?? "website.zip", ...(ip ? { ip } : {}),
    ...(ns ? { nameServers: ns } : {}) };
  const out = need(f, "out");
  mkdirSync(out, { recursive: true });
  const font = `data:font/woff2;base64,${
    readFileSync(FONT).toString("base64")}`;
  const made: string[] = [];
  for (const lang of ["en", "ar"] as const) {
    const r = marketingHostingPack(input, lang,
      { pictures: maskedPictures(), draft, font });
    if (!r.ok) throw new Error(r.refusal);
    if (lang === "ar" && r.lang !== "ar") {
      made.push(`Arabic held: ${r.arabicHeld} lines wait for the gate`);
      continue;
    }
    const file = `${out}/hosting-${r.lang}${r.draft ? "-draft" : ""}.pdf`;
    await m.printPdf(r.html, file);
    made.push(file);
  }
  return made.join("\n");
}
