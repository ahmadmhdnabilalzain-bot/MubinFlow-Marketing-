// The files a launch adds to the build for Pages. Live: only /api/*
// runs code, handed to the form Worker, so the form posts to the site's
// own address. Staging: every request needs the review login, nothing
// is indexed, and the build's own headers are applied.
import { createHash } from "node:crypto";
import type { SiteFile } from "../adapter";

const file = (path: string, text: string): SiteFile => ({ path,
  bytes: new TextEncoder().encode(text) });
/** Not the site's: our own notes and another host's rules. */
const OURS = ["golive-needs.json", ".htaccess", ".htpasswd"];

const API = `if (url.pathname.startsWith('/api/')) {
      return env.FORM ? env.FORM.fetch(req)
        : new Response(null, { status: 404 });
    }`;

const liveWorker = () => `export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    ${API}
    return env.ASSETS.fetch(req);
  },
};
`;

/** `_headers` as [path pattern, [name, value][]]. */
export function headerRules(text: string): [string, string[][]][] {
  const out: [string, string[][]][] = [];
  for (const line of text.split("\n")) {
    const h = /^\s+([^:]+):\s*(.*)$/.exec(line);
    if (h) out.at(-1)?.[1].push([h[1]!, h[2]!]);
    else if (line.startsWith("/")) out.push([line.trim(), []]);
  }
  return out;
}

const stagingWorker = (login: string, rules: unknown) => `
const LOGIN = '${login}';
const RULES = ${JSON.stringify(rules)};
const match = (p, path) => new RegExp('^' + p.split('*')
  .map((s) => s.replace(/[.+?^\${}()|[\\]\\\\]/g, '\\\\$&')).join('.*')
  + '$').test(path);
async function allowed(req) {
  const sent = new TextEncoder().encode(
    req.headers.get('authorization') || '');
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', sent));
  return [...sum].map((b) => b.toString(16).padStart(2, '0')).join('')
    === LOGIN;
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const noindex = 'noindex, nofollow, noarchive';
    if (!(await allowed(req))) return new Response('Sign in', {
      status: 401, headers: { 'www-authenticate': 'Basic realm="Review"',
        'x-robots-tag': noindex } });
    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: *\\nDisallow: /\\n');
    }
    ${API}
    const res = await env.ASSETS.fetch(req);
    const out = new Response(res.body, res);
    for (const [pattern, headers] of RULES) {
      if (!match(pattern, url.pathname)) continue;
      for (const [k, v] of headers) out.headers.set(k, v);
    }
    out.headers.set('x-robots-tag', noindex);
    out.headers.set('cache-control', 'private, no-store');
    return out;
  },
};
`;

export const basicAuth = (user: string, pass: string) =>
  `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}`;

const routes = (include: string) => file("_routes.json",
  JSON.stringify({ version: 1, include: [include], exclude: [] }));

export function forPages(files: SiteFile[],
  review?: { user: string; pass: string }): SiteFile[] {
  const own = files.filter((f) => !OURS.includes(f.path));
  if (!review) {
    return [...own, file("_worker.js", liveWorker()), routes("/api/*")];
  }
  const login = createHash("sha256")
    .update(basicAuth(review.user, review.pass)).digest("hex");
  const headers = own.find((f) => f.path === "_headers");
  const rules = headerRules(new TextDecoder().decode(headers?.bytes));
  return [...own, file("_worker.js", stagingWorker(login, rules)),
    routes("/*")];
}
