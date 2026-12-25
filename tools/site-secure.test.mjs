// What a delivered site folder must never hold or do
// (clean-pool/websites/security/). Each rule has a case that fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { secureFaults } from './lib/site-secure.mjs';
import { siteFileFaults } from './lib/site-qa-files.mjs';
import { headersFile, htaccessFile, permissions }
  from './lib/site-headers.mjs';
import { hardenSite } from './lib/site-harden.mjs';

const CSP = "default-src 'none'; script-src 'self'; base-uri 'none'";
const page = (body, csp = CSP) => '<!doctype html><head><meta '
  + `http-equiv="Content-Security-Policy" content="${csp}"></head>`
  + `<body>${body}</body>`;
function folder(files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'secure-'));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(d, name)), { recursive: true });
    fs.writeFileSync(path.join(d, name), text);
  }
  return d;
}
const faults = (files) => secureFaults(folder(files)).join('\n');
const one = (body, csp) => faults({ 'index.html': page(body, csp) });

test('a plain page has no fault', () => {
  assert.equal(one('<form method="post" action="/api/forms/c">'
    + '<input name="email"></form><script src="/a.js"></script>'
    + '<link rel="canonical" href="https://shop.example/">'), '');
});

test('private files never ship', () => {
  for (const f of ['.env', '.env.local', '.git/config', 'db.sql',
    'index.html.bak', 'app.js.map', 'server.key', 'id_rsa',
    'package.json', 'node_modules/x/i.js', 'error.log']) {
    assert.match(faults({ [f]: 'x' }), /private file/, f);
  }
  assert.equal(faults({ '.htaccess': '', _headers: '' }), '');
});

test('a secret key in any shipped text file fails', () => {
  // built from parts so no key pattern is written in this file
  const keys = [['sk', 'live', 'a'.repeat(24)], ['rk', 'live',
    'b'.repeat(24)], ['sk', 'test', 'c'.repeat(24)]].map((k) => k.join('_'));
  keys.push(`AKIA${'A'.repeat(16)}`, `ghp_${'d'.repeat(36)}`,
    `${'-'.repeat(5)}BEGIN PRIVATE KEY${'-'.repeat(5)}`);
  for (const k of keys) {
    assert.match(faults({ 'a.js': `const k="${k}";` }), /secret key/, k);
  }
  assert.equal(faults({ 'a.js': `pk_live_${'e'.repeat(24)}` }), '');
});

test('a form never sends over http or puts a password in the address',
  () => {
    assert.match(one('<form method="post" action="http://a.example/f">'
      + '</form>'), /over http/);
    assert.match(one('<form action="/in"><input type="password"></form>'),
      /password/);
    assert.match(one('<form><input type=email name=e></form>'), /GET/);
    assert.equal(one('<form role="search" action="/s">'
      + '<input type="search" name="q"></form>'), '');
  });

test('a file field says which files it takes', () => {
  assert.match(one('<input type="file" name="cv">'), /accept/);
  assert.equal(one('<input type="file" accept=".pdf">'), '');
});

test('a script from elsewhere is pinned by its hash', () => {
  assert.match(one('<script src="https://cdn.example/x.js"></script>'),
    /integrity/);
  assert.match(one('<link rel="stylesheet" href="//cdn.example/x.css">'),
    /integrity/);
  assert.equal(one('<script src="https://cdn.example/x.js" '
    + 'integrity="sha384-abc" crossorigin="anonymous"></script>'), '');
  // these two vendors forbid a pinned copy
  assert.equal(one('<script src="https://js.stripe.com/v3/"></script>'
    + '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js">'
    + '</script>'), '');
});

test('a tracker never loads before the visitor says yes', () => {
  const src = 'https://www.googletagmanager.com/gtag/js?id=G-1';
  assert.match(one(`<script async src="${src}"></script>`), /before/);
  assert.equal(one(`<script type="text/plain" data-category="analytics" `
    + `src="${src}"></script>`), '');
});

test('a policy that lets any script run fails', () => {
  assert.match(one('', "default-src *"), /policy/);
  assert.match(one('', "script-src 'unsafe-inline'; object-src 'none'; "
    + "base-uri 'none'"), /unsafe-inline/);
});

test('the delivery gate reads these faults', () => {
  const d = folder({ 'index.html': page(''), '.env': 'A=1' });
  assert.match(siteFileFaults(d).join('\n'), /private file/);
});

test('the shipped policy names no feature a browser rejects', () => {
  assert.doesNotMatch(permissions(), /interest-cohort/);
});

const PAGES = [{ file: 'index.html', csp: CSP }];

test('subdomains are covered only when all are known to be https', () => {
  for (const make of [headersFile, htaccessFile]) {
    assert.match(make(PAGES), /max-age=63072000/);
    assert.doesNotMatch(make(PAGES), /includeSubDomains/);
    assert.match(make(PAGES, [], { subdomainsHttps: true }),
      /max-age=63072000; includeSubDomains/);
  }
});

test('a built folder carries the choice into both files', async () => {
  const d = folder({ 'index.html': page('<h1>A</h1>') });
  await hardenSite(d, { name: 'A', subdomainsHttps: true });
  for (const f of ['_headers', '.htaccess']) {
    assert.match(fs.readFileSync(path.join(d, f), 'utf8'),
      /includeSubDomains/, f);
  }
});

test('Apache serves no settings or dot file, but .well-known', () => {
  const t = htaccessFile(PAGES);
  assert.match(t, /<Files(Match)? "[^"]*_headers/);
  const rule = /RedirectMatch 404 "([^"]+)"/.exec(t)?.[1];
  assert.ok(rule, 'no rule for dot files');
  const re = new RegExp(rule);
  for (const u of ['/.env', '/.git/config', '/a/.htpasswd']) {
    assert.ok(re.test(u), u);
  }
  for (const u of ['/.well-known/security.txt', '/a.b/c.html', '/']) {
    assert.ok(!re.test(u), u);
  }
});
