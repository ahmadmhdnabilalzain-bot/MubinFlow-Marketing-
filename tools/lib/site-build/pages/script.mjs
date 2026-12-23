// The one script of a composed page: our own file beside the site, named
// by its hash in the page's policy, as the block runtime's is. The page
// reads whole without it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cspOf } from '../../web-assemble.mjs';
import { clickEvent, homeCount } from './clicks.mjs';
import { kindOf } from './kind.mjs';
import { hasCard } from
  '../../../../packages/site-forms/src/card.js';

const read = (name) => fs.readFileSync(new URL(`client/${name}`,
  import.meta.url), 'utf8');

/** The script a page carries, or null. */
export function scriptOf(page, ctx) {
  const kind = kindOf(page, ctx);
  // the card check is the forms package's own, so there is one source
  if (kind === 'contact') return `${hasCard}\n${read('contact.js')}`;
  // the staged home's product buttons are counted as their pages' are
  if (page.key === 'home' && ctx.first) {
    return ctx.first.groups.some((g) => homeCount(g, ctx))
      ? read('count.js') : null;
  }
  const counted = kind === 'product' && (page.copy.callsToAction ?? [])
    .some((c) => clickEvent(page, ctx, c.destination));
  return counted ? read('count.js') : null;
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
