// The switch against a real Apache: a client's web root with WordPress
// rules of their own, our folder, our block, and the way back.
// Run: node --import tsx packages/site-deploy/scripts/apache-proof.ts
// (needs apache2; run as root, it serves as www-data on 127.0.0.1)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { request } from "node:http";
import os from "node:os";
import path from "node:path";
import type { FileOps } from "../src/fileHost";
import type { Http } from "../src/http";
import { redirectsOf } from "../src/switch/block";
import { publish, wayBack, type Switching } from "../src/switch/engine";
import { htaccessFile } from "../../../tools/lib/site-headers.mjs";

const PORT = 8391, DOMAIN = "demo.example";
const say = (s: string) => process.stdout.write(`${s}\n`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "apache-proof-"));
const root = path.join(tmp, "public_html");
fs.chmodSync(tmp, 0o755);
const put = (p: string, s: string | Uint8Array) => {
  fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true });
  fs.writeFileSync(path.join(root, p), s);
};

const THEIRS = `# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^(.*)index\\.html$ /$1 [R=301,L]
RewriteRule ^index\\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress
Redirect 301 /old-menu /about.html
`;

const FORCED = `RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !=https
RewriteRule ^(.*)$ https://%{HTTP_HOST}/$1 [R=301,L]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
`;

function apache(override = "All") {
  const mod = (n: string) => `LoadModule ${n}_module `
    + `/usr/lib/apache2/modules/mod_${n}.so`;
  const conf = path.join(tmp, "apache.conf");
  fs.writeFileSync(conf, [`ServerRoot ${tmp}`, `Listen 127.0.0.1:${PORT}`,
    ...["mpm_event", "authz_core", "mime", "dir", "rewrite", "headers",
      "alias"].map(mod),
    "User www-data", "Group www-data", "ServerName localhost",
    `PidFile ${tmp}/pid`, `ErrorLog ${tmp}/error.log`,
    "TypesConfig /etc/mime.types", `DocumentRoot ${root}`,
    "DirectoryIndex index.php index.html",
    `<Directory ${root}>`, `  AllowOverride ${override}`,
    "  Options FollowSymLinks", "  Require all granted", "</Directory>",
    ""].join("\n"));
  const ctl = (a: string) => execFileSync("apache2", ["-f", conf, "-k", a]);
  ctl("start");
  // the stop is waited for, so that the port is free again
  return () => {
    ctl("stop");
    while (fs.existsSync(`${tmp}/pid`)) execFileSync("sleep", ["0.2"]);
  };
}

let blind = false;
const http: Http = (r) => new Promise((ok, bad) => {
  const u = new URL(r.url);
  // no certificate here: https is said as a proxy before Apache says it
  const tls = u.protocol === "https:" && !blind
    ? { "x-forwarded-proto": "https" } : {};
  const q = request({ host: "127.0.0.1", port: PORT, method: r.method,
    path: u.pathname + u.search, headers: { ...r.headers, ...tls,
      host: u.hostname } }, (res) => {
    const parts: Buffer[] = [];
    res.on("data", (c) => parts.push(c));
    res.on("end", () => ok({ status: res.statusCode!,
      headers: res.headers as Record<string, string>,
      body: Buffer.concat(parts) }));
  });
  q.on("error", bad);
  q.end();
});

const ops: FileOps = {
  list: async (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .map((e) => e.name + (e.isDirectory() ? "/" : "")),
  read: async (p) => new Uint8Array(fs.readFileSync(p)),
  write: async (p, b) => {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, b);
  },
  remove: async (p) => fs.rmSync(p, { recursive: true }),
};

const enc = (s: string) => new TextEncoder().encode(s);
const build = (words: string) => {
  const html = (at: string, lang: string) => ({ path: `${at}index.html`,
    bytes: enc(`<html lang="${lang}"><title>${words} ${at}</title></html>`) });
  const pages = [html("", "en"), html("en/", "en"), html("ar/", "ar")];
  return [...pages, { path: "img/logo.png", bytes: enc(`PNG ${words}`) },
    { path: "_redirects", bytes: enc("/ /en/ 301\n") },
    { path: ".htaccess", bytes: enc(htaccessFile(pages.map((p) => ({
      file: p.path, csp: "default-src 'self'" })))) }];
};

async function main() {
  put(".htaccess", THEIRS);
  put("index.php", "their WordPress");
  put("about.html", "their about page");
  put("img/logo.png", "their logo");
  put(".well-known/check.txt", "their well-known");
  let stop = apache();
  const show = async (label: string, at: string) => {
    const r = await http({ method: "GET", url: `https://${DOMAIN}${at}`,
      headers: {} });
    const h = r.headers;
    say(`  ${label.padEnd(34)} ${at.slice(0, 30).padEnd(30)} ${r.status} ${
      h["location"] ? `-> ${h["location"]!.replace(/^https?:\/\/[^/]+/, "")}`
        : new TextDecoder().decode(r.body).replace(/<[^>]+>/g, "")
          .slice(0, 24)}${h["x-robots-tag"] ? " [noindex]" : ""}${
      h["content-security-policy"] ? " [csp]" : ""}`);
  };
  const paths = ["/", "/en/", "/en", "/ar/", "/img/logo.png", "/about.html",
    "/blog/a-post", "/old-menu", "/.well-known/check.txt", "/en/index.html"];
  const all = async (title: string) => {
    say(title);
    for (const p of paths) await show(p, p);
  };
  const copies = new Map<string, { path: string; bytes: Uint8Array }[]>();
  let n = 0;
  const state: Switching["state"] = {};
  const i: Switching = { site: { ops, root }, domain: DOMAIN, http, state,
    save: () => {}, random: () => `check${++n}`,
    copies: { put: async (k, f) => { copies.set(k, f); },
      get: async (k) => copies.get(k) } };
  const release = (words: string) => ({ files: build(words), print: words,
    redirects: redirectsOf(build(words))! });
  try {
    await all("before");
    for (const words of ["first", "second"]) {
      say(`publish ${words}: ${JSON.stringify((await publish(i,
        release(words))).code)}`);
    }
    await all("live");
    await show("our folder asked for by name",
      `/${state.history!.at(-1)}/en/`);
    say(`their lines unchanged below the block: ${fs.readFileSync(path.join(
      root, ".htaccess"), "utf8").endsWith(THEIRS)}`);
    say(`way back: ${(await wayBack(i)).code}`);
    await show("the release before", "/en/");
    say(`way back: ${(await wayBack(i)).code}`);
    await all("after the way back");
    say(`.htaccess byte for byte as it was: ${fs.readFileSync(path.join(
      root, ".htaccess"), "utf8") === THEIRS}`);
    say("their own force-https and www rules, below our block");
    put(".htaccess", FORCED + THEIRS);
    const forms = async (title: string) => {
      say(title);
      for (const f of ["http://", "http://www.", "https://", "https://www."]) {
        const r = await http({ method: "GET", url: `${f}${DOMAIN}/en/`,
          headers: {} });
        say(`  ${`${f}${DOMAIN}/en/`.padEnd(34)} ${r.status} ${
          r.headers["location"] ?? new TextDecoder().decode(r.body)
            .replace(/<[^>]+>/g, "").slice(0, 24)}`);
      }
    };
    await forms("  before");
    const third = await publish(i, release("third"));
    say(`  publish: ${third.code}${"why" in third ? `: ${third.why}` : ""}`);
    await forms("  live");
    await wayBack(i);
    say("the same, where the server is not told the scheme");
    blind = true;
    const unknown = await publish(i, release("fifth"));
    say(`  publish: ${unknown.code}${"why" in unknown ? `: ${unknown.why}`
      : ""}`);
    blind = false;
    put(".htaccess", THEIRS);
    stop();
    say("a server that does not read their .htaccess rules");
    stop = apache("None");
    const no = await publish(i, release("fourth"));
    say(`  publish: ${no.code}: ${"why" in no ? no.why : ""}`);
    say(`  .htaccess untouched: ${fs.readFileSync(path.join(root,
      ".htaccess"), "utf8") === THEIRS}`);
  } finally {
    stop();
    say(`apache errors: ${fs.readFileSync(`${tmp}/error.log`, "utf8")
      .split("\n").filter((l) => /\[(error|crit|alert|emerg)\]|:error\]/
        .test(l)).length}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
