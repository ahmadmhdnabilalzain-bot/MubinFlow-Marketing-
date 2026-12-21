// Rebuilds a committed build with no model call (W-WEB-FIX-SITE): the
// page the seat drafted is recovered from the built page (what the
// build added is taken off again), then the build's own steps run on
// it: the assembler, the form binding, the technical layer and the
// site hardening. Free; the same code the maker runs after its draft.
import fs from 'node:fs';
import path from 'node:path';
import { assemble } from './web-assemble.mjs';
import { bindForms } from './site-form-bind.mjs';
import { applyTechnicalLayer, applyPageBasics } from './site-layer-apply.mjs';
import { specFromPage } from './site-layer-spec.mjs';
import { makeTouchIcon } from './touch-icon.mjs';
import { hardenSite } from './site-harden.mjs';

const ADDED = [
  /<meta http-equiv="Content-Security-Policy"[^>]*>\n?/gi,
  /<script\b[^>]*\bsrc="mf-runtime\.js"[^>]*><\/script>\n?/gi,
  /<script\b[^>]*application\/ld\+json[\s\S]*?<\/script>\n?/gi,
  /<link\b[^>]*rel="(canonical|apple-touch-icon|icon|manifest)"[^>]*>\n?/gi,
  /<meta\b[^>]*(property="og:|name="twitter:)[^>]*>\n?/gi,
  /<!-- mf-harden:start -->[\s\S]*?<!-- mf-harden:end -->\n?/g];
const unwrap = (h) => h.replace(/\n(?=[^<\n]*"[^<]*>)/g, ' ');
const AT = /\sdata-mf-at\s*=\s*("[^"]*"|'[^']*')/gi;
const owned = (s) => s.replace(/&#39;/g, '\'');

/** The draft page recovered from a built page. */
export function draftOf(built) {
  let h = built;
  for (const re of ADDED) h = h.replace(re, '');
  // a mount's tag is one line again: the assembler's own breaks go
  h = h.replace(/<[a-z][^>]*\sdata-mf-block\s*=[^>]*>/gi,
    (t) => t.replace(/\s+/g, ' '));
  h = h.replace(AT, '');
  // props the build wrote itself (_files and the like) are not the seat's
  h = h.trim();
  return h.replace(/data-mf-props='([^']*)'/g, (all, j) => {
    try {
      const o = JSON.parse(owned(j));
      for (const k of Object.keys(o)) if (k.startsWith('_')) delete o[k];
      // the old cool grey default of a peel's back (not the seat's)
      if (o.flap === '#e4e7eb') delete o.flap;
      return `data-mf-props='${JSON.stringify(o).replace(/'/g,
        '\\u0027')}'`;
    } catch { return all; }
  });
}

/** Rebuilds `dir` (a build folder) in place; returns what it did. */
export async function rebuild(dir, { origin, name, now }) {
  const page = path.join(dir, 'index.html');
  const html = draftOf(fs.readFileSync(page, 'utf8'));
  const files = fs.existsSync(path.join(dir, 'assets'))
    ? fs.readdirSync(path.join(dir, 'assets'), { recursive: true })
      .filter((x) => fs.statSync(path.join(dir, 'assets', x)).isFile())
      .map((x) => `assets/${x}`) : [];
  const built = await assemble(html, { dir, files });
  if (!built.ok) throw new Error(`assemble: ${built.faults.join('; ')}`);
  const out = bindForms(built.html).html;
  fs.writeFileSync(page, `${out}\n`);
  const hero = fs.readdirSync(dir).find((f) => /-hero-picture\./.test(f));
  const icon = await makeTouchIcon(dir, out, hero && `/${hero}`);
  const made = specFromPage({ client: name, brand: { name } }, out,
    { origin, now, name, ...(icon ? { icon } : {}),
      ...(hero ? { hero: `/${hero}`, heroAlt: `${name} hero picture` }
        : {}) });
  if (made.spec) applyTechnicalLayer(dir, made.spec);
  else applyPageBasics(dir);
  const hard = await hardenSite(dir, { name, origin });
  return { blocks: built.blocks, runtime: built.runtime, hard };
}
