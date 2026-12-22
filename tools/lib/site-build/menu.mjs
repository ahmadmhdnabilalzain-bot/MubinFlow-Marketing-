// The menu's one script, on the pages whose menu links to a place on the
// page itself. It stands beside the page's other script: the policy names
// each by its hash.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cspOf } from '../web-assemble.mjs';

export const MENU_FILE = 'mf-menu.js';
const code = fs.readFileSync(new URL('pages/client/menu.js',
  import.meta.url), 'utf8');
const hash = `sha256-${crypto.createHash('sha256').update(code)
  .digest('base64')}`;
const MENU = /<nav class="nav" id="site-menu" popover[\s\S]*?<\/nav>/;

/** Whether the menu of the page at `url` links into that page. */
export const inPage = (html, url) => [...(MENU.exec(html)?.[0] ?? '')
  .matchAll(/href="([^"]*)#[^"]*"/g)].some((m) => !m[1] || m[1] === url);

/** The page with the script, written beside the site in `out`. */
export function withMenu(html, out, url) {
  if (!inPage(html, url)) return html;
  fs.writeFileSync(path.join(out, MENU_FILE), code);
  const tag = `<script src="/${MENU_FILE}" defer\n integrity="${hash}">`
    + '</script>';
  const policy = /(script-src )/;
  const named = policy.test(html)
    ? html.replace(policy, `$1'${hash}' `)
    : html.replace('</head>', '<meta http-equiv="Content-Security-Policy"'
      + `\n content="${cspOf(hash)}">\n</head>`);
  return named.replace('</head>', `${tag}\n</head>`);
}
