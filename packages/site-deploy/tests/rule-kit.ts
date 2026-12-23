// What the tests of the restore rule share: the three hosts, a publish
// into each, and a process that stops between two calls.
import { fingerprintOf, type ElsewhereInput, type HostRef } from "../src";
import type { SiteFile } from "../src/adapter";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { ROOT } from "./fake-cpanel";
import { CLIENT, file, opts } from "./kit";

export const NOW = Date.parse("2026-12-23T08:00:00Z");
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
export type Web = ElsewhereInput["options"]["http"];

export function inputOf(type: Kind, http: Web, over: Partial<{
  files: SiteFile[]; state: LaunchState;
  backups: ReturnType<typeof memoryBackups> }> = {}): ElsewhereInput {
  const files = over.files ?? siteOf("Demo");
  const state = over.state ?? {};
  const print = fingerprintOf(files, null);
  state.staging = { fingerprint: print, stamp: print,
    url: "https://s.example", at: "t" };
  return { site: { job: "J-1", client: CLIENT, files, config: null },
    tools: { now: () => NOW }, stamp: print, options: { ...opts(http),
      sleep: async () => {} }, host: refOf(type),
    domain: "demo.example", approved: { fingerprint: print, at: "t" },
    gates: "g", state, save: () => {}, confirms: [],
    sleep: async () => {}, backups: over.backups ?? memoryBackups(),
    receive: async (f) => ({ ok: true, files: f }) };
}

/** As a process that stops after its `n`th call to the host: nothing
 * leaves it afterwards, and what was saved is what is left. */
export function stopping(i: ElsewhereInput, n: number) {
  let calls = 0;
  let saved = structuredClone(i.state);
  const http = i.options.http;
  const run = { ...i, save: (s: LaunchState) => {
    if (calls < n) saved = structuredClone(s);
  }, options: { ...i.options, http: (async (r) => {
    if (calls >= n) throw new Error("stopped");
    const res = await http(r);
    if (++calls >= n) throw new Error("stopped");
    return res;
  }) as Web } };
  return { run, left: () => structuredClone(saved),
    reached: () => calls >= n };
}
