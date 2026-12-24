// A launch on a client's own host, as the order step calls it: a built
// site, the three hosts' facts, and what the order keeps.
import { fingerprintOf, type ElsewhereInput, type HostRef } from "../src";
import type { SiteFile } from "../src/adapter";
import type { Http } from "../src/http";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { ROOT } from "./fake-cpanel";
import { CLIENT, file, opts, OWN } from "./kit";

export const NOW = Date.parse("2026-12-23T08:00:00Z");
export const DOMAIN = "demo.example";
const page = (title: string, at: string, more = "") => `<html lang="en"${
  more}><title>${title}</title><link rel="canonical" `
  + `href="https://demo.example/${at}"></html>`;
export const siteOf = (title: string): SiteFile[] => [
  file("index.html", page(title, "")),
  file("en/index.html", page(`${title} en`, "en/")),
  file("ar/index.html", page(`${title} ar`, "ar/", ' dir="rtl"'))];
const FACTS = { cpanel: { host: "cp.demo.example", cpanelUser: "u",
  docroot: ROOT }, netlify: { siteId: "s" },
vercel: { teamId: "t", projectName: "p" } };
export type Kind = keyof typeof FACTS;
export const refOf = (type: Kind): HostRef => ({ client: CLIENT,
  ref: "secret:site-host:abcd1234", type, facts: FACTS[type] });

export function inputOf(type: Kind, http: Http, over: Partial<{
  files: SiteFile[]; state: LaunchState;
  backups: ReturnType<typeof memoryBackups> }> = {}): ElsewhereInput {
  const files = over.files ?? siteOf("Demo");
  const state = over.state ?? {};
  const print = fingerprintOf(files, null);
  state.staging = { fingerprint: print, stamp: print,
    url: "https://s.example", at: "t" };
  return { site: { job: "J-1", client: CLIENT, files, config: null },
    own: OWN,
    tools: { now: () => NOW }, stamp: print, options: opts(http),
    host: refOf(type), domain: DOMAIN,
    approved: { fingerprint: print, at: "t" }, gates: "g", state,
    save: () => {}, sleep: async () => {},
    backups: over.backups ?? memoryBackups(),
    receive: async (f) => ({ ok: true, files: f }) };
}
