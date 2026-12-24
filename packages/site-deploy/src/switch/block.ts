// The one thing we ever write in a client's own file: a marked block at
// the top of the web root's `.htaccess`. It serves our folder for what
// is ours and lets all else go on to what they have. Taking the block
// out again leaves every other byte as it is.
import type { SiteFile } from "../adapter";

export const FOLDER = /^mf-[a-z0-9]{16}$/;
export const MARKER = "mf-marker.txt";
const BEGIN = "# BEGIN MubinFlow ", END = "# END MubinFlow";

export type Redirect = { from: string; to: string; code: number };

/** Build files that are instructions to a host, not pages of the site. */
export const notServed = (path: string): boolean =>
  /(^|\/)\.ht[^/]*$|^(_redirects|_headers|golive-needs\.json)$/i.test(path);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\\s]/g, "\\$&");

/** `_redirects` as plain path to path. Anything richer is refused. */
export function redirectsOf(files: SiteFile[]): Redirect[] | null {
  const f = files.find((x) => x.path === "_redirects");
  const out: Redirect[] = [];
  for (const line of new TextDecoder().decode(f?.bytes).split("\n")) {
    const [from, to, code = "301", ...more] = line.trim().split(/\s+/);
    if (!from || from.startsWith("#")) continue;
    if (!to || more.length || /[*:]/.test(from) || !from.startsWith("/")
      || !/^[\w\-./:%?=&#]+$/.test(to) || !/^30[12378]$/.test(code)) {
      return null;
    }
    out.push({ from, to, code: Number(code) });
  }
  return out;
}

/** The scheme as the server, or the proxy before it, tells it. */
const SCHEME = ["RewriteRule ^ - [E=mfs:http]",
  "RewriteCond %{HTTPS} =on [OR]",
  "RewriteCond %{HTTP:X-Forwarded-Proto} =https [NC]",
  "RewriteRule ^ - [E=mfs:https]"];

/** `aside`: the address forms that redirect by the client's own rules;
 * our block steps over its own rules for them and copies nothing. */
export function blockOf(name: string, redirects: Redirect[],
  aside: string[]): string {
  const own = `%{DOCUMENT_ROOT}/${name}/$1`;
  // the server's own redirects would say http behind a proxy that
  // ends https before it, so ours name the scheme that was asked
  const here = "%{ENV:mfs}://%{HTTP_HOST}";
  const rules: string[][] = [
    ...redirects.map((r) => [`RewriteRule ^${esc(r.from.slice(1))}$ ${
      r.to.startsWith("/") ? here : ""}${r.to} [R=${r.code},L]`]),
    // a file of ours (never a hidden one, never our folders by name)
    [`RewriteCond ${own} -f`,
      `RewriteRule ^((?!\\.|mf-[a-z0-9]{16}/).+)$ /${name}/$1 [L]`],
    // a page address of ours
    [`RewriteCond ${own}index.html -f`,
      `RewriteRule ^((?:(?!\\.)[^/]+/)*)$ /${name}/$1index.html [L]`],
    [`RewriteCond ${own}/index.html -f`,
      `RewriteRule ^((?!\\.).*[^/])$ ${here}/$1/ [R=301,L]`],
  ];
  const skip = aside.length ? [
    `RewriteCond %{ENV:mfs}://%{HTTP_HOST} ^(${aside.map(esc).join("|")})$ `
      + "[NC]", `RewriteRule ^ - [S=${rules.length}]`] : [];
  const lines = [`${BEGIN}${name}`, "<IfModule mod_rewrite.c>",
    "RewriteEngine On", ...SCHEME, ...skip, ...rules.flat(),
    "</IfModule>", END];
  return `${lines.join("\n")}\n`;
}

/** Our folder's own file. Turning rewriting on here keeps the rules
 * above it from being run again on our files. */
export function folderRules(name: string, files: SiteFile[]): SiteFile {
  const theirs = files.find((f) => f.path === ".htaccess");
  // the build's header rules name page addresses; here they have ours
  const built = new TextDecoder().decode(theirs?.bytes)
    .replace(/m#\^/g, `m#^(?:/${name})?`);
  const text = ["RewriteEngine On", ...SCHEME,
    // the server is asked which scheme and host it was reached by
    `RewriteRule ^mf-tell$ /${name}/${MARKER}?s=%{ENV:mfs}&h=%{HTTP_HOST} `
      + "[R=302,L]",
    `RewriteCond %{DOCUMENT_ROOT}/${name}/${MARKER} -f`,
    `RewriteRule ^mf-probe$ /${name}/${MARKER} [L]`,
    // asked for by the folder's own name: not for search engines
    `<If "%{THE_REQUEST} =~ m#\\s/${name}[/? ]#">`,
    "  <IfModule mod_headers.c>",
    "    Header set X-Robots-Tag \"noindex\"", "  </IfModule>", "</If>",
    built].join("\n");
  return { path: ".htaccess", bytes: new TextEncoder().encode(text) };
}

/** One letter for each byte: their file may be in any charset. */
const read = (b: Uint8Array) => Buffer.from(b).toString("latin1");
const write = (s: string) => new Uint8Array(Buffer.from(s, "latin1"));
const BLOCK = new RegExp(`(^|\\n)${BEGIN}(mf-[a-z0-9]{16})\\r?\\n`
  + `[\\s\\S]*?\\n${END}(\\r?\\n|$)`, "g");

export type Found = { names: string[]; rest: Uint8Array;
  /** A marker of ours whose other end is gone: not ours to judge. */
  broken: boolean };

export function findBlocks(bytes: Uint8Array): Found {
  const names: string[] = [];
  const rest = read(bytes).replace(BLOCK, (_m, lead: string,
    name: string) => { names.push(name); return lead; });
  return { names, rest: write(rest),
    broken: new RegExp(`(^|\\n)(${BEGIN}|${END})`).test(rest) };
}

/** The whole of the block that names `name`, as it stands. */
export const blockText = (bytes: Uint8Array, name: string): string =>
  [...read(bytes).matchAll(BLOCK)].filter((m) => m[2] === name)
    .map((m) => m[0].slice(m[1]!.length))[0] ?? "";

/** `block` first, then their file exactly as it was without ours. */
export const withBlock = (block: string, rest: Uint8Array): Uint8Array =>
  new Uint8Array([...write(block), ...rest]);

export const same = (a: Uint8Array | null, b: Uint8Array | null) =>
  a === null || b === null ? a === b : Buffer.from(a).equals(b);

/** A write that broke off: the start of exactly what we sent. */
export const halfOf = (now: Uint8Array, sent: Uint8Array) =>
  now.length < sent.length && same(now, sent.subarray(0, now.length));
