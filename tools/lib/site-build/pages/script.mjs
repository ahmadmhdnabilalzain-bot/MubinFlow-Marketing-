// The one script of a composed page: our own file beside the site, named
// by its hash in the page's policy, as the block runtime's is. The page
// reads whole without it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cspOf } from '../../web-assemble.mjs';
import { kindOf } from './kind.mjs';

/** The script a page carries, or null. */
export function scriptOf(page, ctx) {
  if (kindOf(page, ctx) !== 'contact') return null;
  return fs.readFileSync(new URL('client/contact.js', import.meta.url),
    'utf8');
}

export function withScript(html, out, name, code) {
  const hash = `sha256-${crypto.createHash('sha256').update(code)
    .digest('base64')}`;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, name), code);
  const tag = `<meta http-equiv="Content-Security-Policy"\n content="${
    cspOf(hash)}">\n<script src="${name}" defer\n integrity="${
    hash}"></script>`;
  return { ok: true, baked: [], blocks: [],
    html: html.replace(/<\/head>/i, `${tag}\n</head>`) };
}
