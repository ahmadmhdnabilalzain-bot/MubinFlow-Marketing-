// What the tests of the switch share: a client's site on the stand-in
// host, one publish into it, and a process that stops at any call.
import { cpanelAdapter } from "../src/adapters/cpanel";
import type { SiteFile } from "../src/adapter";
import type { Http } from "../src/http";
import { publish, wayBack, type Release, type Switching }
  from "../src/switch/engine";
import { fakeCpanel, ROOT } from "./fake-cpanel";
import { file, KEY } from "./kit";

export const DOMAIN = "demo.example";
export const HTACCESS = `${ROOT}/.htaccess`;
const WORDPRESS = "# BEGIN WordPress\nRewriteEngine On\nRewriteBase /\n"
  + "RewriteRule ^index\\.php$ - [L]\n# END WordPress\n";

export const page = (words: string, path = "") => file(`${path}index.html`,
  `<html><title>${words}</title><p>${words} ${path}</p></html>`);
export const build = (words: string): SiteFile[] => [page(words),
  page(words, "en/"), page(words, "ar/"), file("style.css", `/*${words}*/`),
  file("img/logo.png", `PNG ${words}`), file("robots.txt", "ok"),
  file(".htaccess", "# headers\n")];
export const release = (words: string): Release => ({ files: build(words),
  print: `print-${words}`, redirects: [] });

export async function clientHost() {
  const cp = await fakeCpanel(KEY);
  const reset = (rules: string | null = WORDPRESS) => {
    cp.disk.clear();
    cp.dirs.clear();
    cp.dirs.add(ROOT);
    Object.assign(cp.state, { down: false, stale: false, rewrites: true,
      cut: undefined, mangle: false, full: false, failAfter: Infinity,
      caseless: false, blind: false, brim: undefined,
      force: { https: false, bare: false } });
    cp.put(`${ROOT}/index.php`, Buffer.from("<?php their site"));
    cp.put(`${ROOT}/index.html`, Buffer.from("THEIR front page"));
    cp.put(`${ROOT}/about.html`, Buffer.from("THEIR about"));
    cp.put(`${ROOT}/img/logo.png`, Buffer.from("THEIR logo \u0000\u00ff"));
    cp.dirs.add(`${ROOT}/img`);
    if (rules !== null) cp.put(HTACCESS, Buffer.from(rules));
  };
  const on = async (path: string) => {
    const r = await cp.http({ method: "GET", headers: {}, manual: true,
      url: `https://${DOMAIN}${path}` });
    return `${r.status} ${Buffer.from(r.body).toString()}`;
  };
  return { ...cp, reset, on };
}
export type Host = Awaited<ReturnType<typeof clientHost>>;

/** The order's side of the switch: what is kept survives a stop. */
export function order() {
  const copies = new Map<string, SiteFile[]>();
  const kept = { state: {} as Switching["state"] };
  let n = 0;
  return (host: Host, http: Http = host.http): Switching => {
    const state = structuredClone(kept.state);
    const files = cpanelAdapter({ facts: { host: "cp.demo.example",
      cpanelUser: "u", docroot: ROOT }, secret: KEY, http,
    review: { user: "r", pass: "p" } }).files!;
    return { site: files, domain: DOMAIN, http, state,
      save: () => { kept.state = structuredClone(state); },
      random: () => `id${++n}`.padEnd(12, "0"),
      copies: { put: async (k, f) => { copies.set(k, f); },
        get: async (k) => copies.get(k) } };
  };
}

/** Every byte on the host that is the client's: all but our folders,
 * and their `.htaccess` without our block. */
export function theirs(host: Host): string {
  const out: string[] = [];
  for (const [p, b] of host.disk) {
    // our folders, and the file we check a write in
    if (/\/mf-[a-z0-9]{16}\/|\/\.htmfnew$/.test(p)) continue;
    const bytes = p === HTACCESS ? b.toString("latin1").replace(
      /# BEGIN MubinFlow [\s\S]*?# END MubinFlow\r?\n/g, "")
      : b.toString("latin1");
    if (p !== HTACCESS || bytes !== "") out.push(`${p}=${bytes}`);
  }
  return out.sort().join("\n");
}

export { publish, wayBack };
