// The guide commands of tools/domain-connect.mjs: print a guide, print
// the screens manifest, or build a draft guide from a provider's help
// pages (read with tools/web.mjs). Drafts are saved unchecked.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  marketingDraftGuide, marketingDraftToJson, type HelpPage,
} from "./guide-draft";
import { marketingScreensManifest, marketingSetupGuide } from "./guide";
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
