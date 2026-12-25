// The security half of the delivery gate: what code can tell about a
// built folder (clean-pool/websites/security/checking.md). Reads files
// only. A rule that needs a live server or a judgement is not here.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { check } from '../../skills/web-developer/scripts/csp-check.mjs';

const PRIVATE = new RegExp('(^|/)(\\.env[^/]*|\\.git|node_modules'
  + '|id_rsa[^/]*|id_ed25519[^/]*|package(-lock)?\\.json)(/|$)'
  + '|\\.(map|sql|sqlite|bak|old|orig|log|pem|key|pfx|p12)$', 'i');
// Keys that must stay on a server. Publishable keys (pk_, a Maps browser
// key) are made to be seen and are not listed.
const SECRET = new RegExp('\\b(sk|rk)_(live|test)_[A-Za-z0-9]{16,}'
  + '|\\bAKIA[0-9A-Z]{16}\\b|\\b(ghp|gho|ghs)_[A-Za-z0-9]{30,}'
  + '|\\bxox[abprs]-[A-Za-z0-9-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY');
const TEXT = /\.(html?|m?js|css|json|txt|xml|svg|webmanifest)$/i;
/** Vendors whose script changes under one address and may not be copied. */
const UNPINNED = ['js.stripe.com', 'challenges.cloudflare.com'];
const TRACKERS = new RegExp(['googletagmanager\\.com',
  'google-analytics\\.com', 'clarity\\.ms', 'connect\\.facebook\\.net',
  'analytics\\.tiktok\\.com', 'sc-static\\.net',
  'static\\.hotjar\\.com'].join('|'));

const walk = (d, base = d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base)
    : [path.relative(base, path.join(d, e.name)).replace(/\\/g, '/')]));
const tags = (html, name) => [...html.matchAll(
  new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
const attr = (tag, name) => new RegExp(
  `\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
  .exec(tag)?.slice(1).find((v) => v !== undefined);
const elsewhere = (url) => /^(https?:)?\/\//i.test(url ?? '')
  ? new URL(url, 'https://site.invalid').host : null;

function formFaults(html) {
  const out = [];
  for (const [whole] of html.matchAll(/<form\b[\s\S]*?<\/form>/gi)) {
    const open = whole.slice(0, whole.indexOf('>') + 1);
    if (/^http:/i.test(attr(open, 'action') ?? '')) {
      out.push('a form sends over http');
    }
    if ((attr(open, 'method') ?? 'get').toLowerCase() === 'post') continue;
    const types = tags(whole, 'input').map((t) => attr(t, 'type'));
    if (types.some((t) => /^(password|email|tel)$/i.test(t ?? ''))) {
      out.push('a form with an email, phone or password field uses GET, '
        + 'which puts it in the address');
    }
  }
  for (const t of tags(html, 'input')) {
    if (attr(t, 'type') === 'file' && !attr(t, 'accept')) {
      out.push('a file field has no accept list');
    }
  }
  return out;
}

function loadFaults(html) {
  const out = [];
  const loads = [...tags(html, 'script').map((t) => [t, attr(t, 'src')]),
    ...tags(html, 'link').filter((t) => /stylesheet/i
      .test(attr(t, 'rel') ?? '')).map((t) => [t, attr(t, 'href')])];
  for (const [t, url] of loads) {
    const host = elsewhere(url);
    if (!host || attr(t, 'type') === 'text/plain') continue;
    if (TRACKERS.test(host)) {
      out.push(`${host} loads before the visitor says yes`);
    } else if (!UNPINNED.includes(host) && !attr(t, 'integrity')) {
      out.push(`${host} is loaded with no integrity hash`);
    }
  }
  return out;
}

function policyFaults(html) {
  const csp = /http-equiv="Content-Security-Policy"\s+content="([^"]*)"/i
    .exec(html)?.[1];
  return csp ? check(csp).fails.map((f) => `the content policy: ${f}`) : [];
}

/** Every security fault of a built folder, one line each. */
export function secureFaults(dir) {
  const out = [];
  for (const f of walk(dir)) {
    if (PRIVATE.test(f)) {
      out.push(`secure: ${f} is a private file and must not ship`);
      continue;
    }
    if (!TEXT.test(f)) continue;
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    if (SECRET.test(text)) out.push(`secure: ${f} holds a secret key`);
    if (!/\.html?$/i.test(f)) continue;
    out.push(...[...formFaults(text), ...loadFaults(text),
      ...policyFaults(text)].map((x) => `secure: ${f}: ${x}`));
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = secureFaults(process.argv[2]);
  for (const f of found) console.log(f);
  console.log(found.length ? `${found.length} faults` : 'PASS');
  process.exit(found.length ? 1 : 0);
}
