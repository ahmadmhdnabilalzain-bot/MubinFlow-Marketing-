// The security and caching headers of a built site (W-WEB-FIX-SITE,
// item 2): `_headers` (Netlify and Cloudflare Pages) and `.htaccess`
// (Apache) say the same. The Content-Security-Policy is the page's own
// meta policy, enforced here as a header and with frame-ancestors
// 'none' (a meta policy cannot carry it); it is never report-only.
// Hashed files (fonts, pictures) are cached for a year as immutable;
// HTML for five minutes.
export const HSTS = 'max-age=63072000';
/** Covering subdomains breaks any that is not on https, so it is sent
 * only when the client has said that all of them are. */
export const hsts = (subdomainsHttps) => (subdomainsHttps === true
  ? `${HSTS}; includeSubDomains` : HSTS);
export const REFERRER = 'strict-origin-when-cross-origin';
export const IMMUTABLE = 'public, max-age=31536000, immutable';
export const SHORT = 'public, max-age=300, must-revalidate';
export const ASSET = 'public, max-age=3600, must-revalidate';
const NO_SCRIPT = 'default-src \'none\'; style-src \'unsafe-inline\'; '
  + 'img-src \'self\' data:; font-src \'self\'; manifest-src \'self\'; '
  + 'base-uri \'none\'; form-action \'self\'';

/** The meta policy of a page, or null. */
const META = /http-equiv="Content-Security-Policy"\s+content="([^"]*)"/i;
export const metaCsp = (html) => META
  .exec(html)?.[1]?.replace(/\s+/g, ' ') ?? null;

/** The policy sent as a header for a page: its own, plus the rule a
 * meta policy cannot hold. */
export const headerCsp = (meta) => `${meta ?? NO_SCRIPT}; `
  + 'frame-ancestors \'none\'';

/** Permissions-Policy: nothing a built site does not use. The camera is
 * for the webcam block and nothing else. */
export function permissions(blocks = []) {
  const cam = blocks.includes('webcam-grid') ? '(self)' : '()';
  return `camera=${cam}, microphone=(), geolocation=(), payment=(), `
    + 'usb=(), serial=(), accelerometer=(self), gyroscope=(self), '
    + 'fullscreen=(self)';
}

const common = (blocks, opts = {}) => [
  ['Strict-Transport-Security', hsts(opts.subdomainsHttps)],
  ['X-Content-Type-Options', 'nosniff'], ['Referrer-Policy', REFERRER],
  ['Permissions-Policy', permissions(blocks)],
  ['X-Frame-Options', 'DENY']];

/** A page file as the paths a host serves it at. */
export function pathsOf(file) {
  const f = `/${file.replace(/\\/g, '/')}`;
  const dir = f.replace(/index\.html?$/, '');
  return f.endsWith('index.html') ? [dir, f]
    : [f, f.replace(/\.html?$/, '')];
}

/** `_headers`. `pages`: [{ file, csp }] (csp: the page's meta policy). */
export function headersFile(pages, blocks = [], opts = {}) {
  const out = ['# Security and caching headers (Netlify, Cloudflare '
    + 'Pages). The policy is enforced, not report-only.', '/*',
  ...common(blocks, opts).map(([k, v]) => `  ${k}: ${v}`)];
  for (const p of pages) {
    for (const at of pathsOf(p.file)) {
      out.push(at, `  Content-Security-Policy: ${headerCsp(p.csp)}`,
        `  Cache-Control: ${SHORT}`);
    }
  }
  out.push('/fonts/*', `  Cache-Control: ${IMMUTABLE}`, '/img/*',
    `  Cache-Control: ${IMMUTABLE}`, '/assets/*',
    `  Cache-Control: ${ASSET}`, '/mf-runtime.js',
    `  Cache-Control: ${ASSET}`, '/*.webmanifest', `  Cache-Control: ${ASSET}`);
  return `${out.join('\n')}\n`;
}

/** `.htaccess`: the same headers for Apache (mod_headers). */
// A cPanel host serves every file it is given: not our settings files,
// and no dot file or folder but .well-known (certificates use it).
const DENY = ['RedirectMatch 404 "/\\.(?!well-known(/|$))"',
  '<FilesMatch "^(_headers|_redirects)$">', '  Require all denied',
  '</FilesMatch>'];

export function htaccessFile(pages, blocks = [], opts = {}) {
  const set = (k, v) => `  Header always set ${k} "${v.replace(/"/g, '\\"')}"`;
  const out = ['# Security and caching headers for Apache (mod_headers).',
    'AddType font/woff2 .woff2', 'AddType application/manifest+json '
    + '.webmanifest', '<IfModule mod_headers.c>',
  ...common(blocks, opts).map(([k, v]) => set(k, v))];
  for (const p of pages) {
    const f = p.file.replace(/\\/g, '/');
    out.push(`  <If "%{REQUEST_URI} =~ m#^(${pathsOf(f).map((x) => x
      .replace(/[.+?^$()[\]{}|\\]/g, '\\$&')).join('|')})$#">`,
    `  ${set('Content-Security-Policy', headerCsp(p.csp))}`,
    `  ${set('Cache-Control', SHORT)}`, '  </If>');
  }
  const dir = (re, v) => out.push(`  <If "%{REQUEST_URI} =~ m#^/(${re})#">`,
    `  ${set('Cache-Control', v)}`, '  </If>');
  dir('fonts/|img/', IMMUTABLE);
  dir('assets/|mf-runtime\\.js|[^/]+\\.webmanifest', ASSET);
  out.push('</IfModule>', ...DENY);
  return `${out.join('\n')}\n`;
}
