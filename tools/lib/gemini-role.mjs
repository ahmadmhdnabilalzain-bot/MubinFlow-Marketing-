// LEDGER 4mo, 4mn, 4mp: the usage gateway lets a Gemini call through
// only for the creative director's seat (or the SEO specialist, once a
// filed blind comparison names Neon the winner), and lets no Arabic
// script go to any Google model, whoever asks. Google's picture and
// film generators are tools, not roles: they need no role, but the
// Arabic rule holds for them too.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kindOf } from './usage-kind.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
export const GEMINI_ROLE = 'creative-director';
export const SEO_ROLE = 'seo-specialist';
export const SEO_VERDICT = 'lab/seo-bakeoff/verdict.json';
export const SEO_WINNER = 'gemini-4-neon';
const ARABIC = new RegExp('[\\u0600-\\u06FF\\u0750-\\u077F'
  + '\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]');

/** True when the filed SEO comparison names Neon the winner. */
export function seoMayUseGemini(root = ROOT) {
  const f = path.join(root, SEO_VERDICT);
  if (!fs.existsSync(f)) return false;
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8')).winner === SEO_WINNER;
  } catch { return false; }
}

/** The reason a Google call must not go, or null. `body` is the
 * request body when it is text; `root` is the repository root. */
export function geminiRefusal({ role, provider, model, body }, root) {
  if (provider !== 'google') return null;
  if (typeof body === 'string' && ARABIC.test(body)) {
    return 'no Arabic script goes to a Google model (LEDGER 4mn)';
  }
  if (kindOf({ provider, model }) !== 'models') return null;
  if (role === GEMINI_ROLE) return null;
  if (role === SEO_ROLE && seoMayUseGemini(root)) return null;
  return `a Gemini call is made for ${GEMINI_ROLE} only (LEDGER 4mo); `
    + `the role is ${role ?? 'none'}`;
}
