// The audit hold (LEDGER 5cm): while org/audit-hold.json holds, the
// gateway refuses every paid picture, film, 3D and sound call, on every
// road. It is lifted only by the owner: `held` false AND `lifted` naming
// the owner and the ledger entry of their yes. No environment variable
// lifts it. A test opens it in code, through the pre-make gate.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WATCHERS } from './usage-kind.mjs';
import { chainFaults, readChain } from './piece-chain.mjs';

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../../org/audit-hold.json');
/** Set by the tests' open gate only: a symbol no JSON file carries. */
export const AUDIT_OPEN = Symbol('audit hold opened by a test');

const LISTEN = /speech-to-text|scribe|audio-isolation|forced-alignment/;
const GOOGLE_MAKER = /image|banana|veo|imagen|lyria/i;

const falWhat = (model) => (WATCHERS.has(model) || LISTEN.test(model)
  ? null : /video/i.test(model) ? 'film' : /music|sound|tts|dialogue|audio/
    .test(model) ? 'sound' : /3d/i.test(model) ? '3D' : 'picture');

/** What a paid request makes: 'picture', 'film', '3D', 'sound', or null
 * (thinking, listening, or no media). */
export function mediaOf(r, model = r.json?.model ?? '') {
  if (r.provider === 'fal') return falWhat(model);
  if (r.provider === 'elevenlabs') {
    return /speech-to-text|audio-isolation|forced-alignment/.test(r.path)
      ? null : 'sound';
  }
  if (r.provider === 'google') {
    const images = r.json?.generationConfig?.responseModalities
      ?.includes('IMAGE');
    if (!GOOGLE_MAKER.test(model) && !images) return null;
    return /veo/i.test(model) ? 'film'
      : /lyria/i.test(model) ? 'sound' : 'picture';
  }
  if (r.provider === 'higgsfield') return 'picture';
  return r.provider === 'runpod' ? 'film' : null;
}

/** The hold as filed; a file that cannot be read stops everything. */
export const readHold = (file = FILE) => JSON.parse(fs.readFileSync(file,
  'utf8'));

/** Whether the filed hold is lifted: by the owner, naming the entry. */
export const lifted = (h) => h.held === false && h.lifted?.by === 'owner'
  && /^\d+[a-z]+$/.test(String(h.lifted.ledger));

/** Why this paid request may not go out, or null. `gate`: a test's
 * open gate of this call, when there is one. */
export function auditRefusal(r, model, gate, hold = readHold()) {
  if (gate?.[AUDIT_OPEN] || lifted(hold)) return null;
  const what = mediaOf(r, model);
  return what && `a paid ${what} call is refused: the audit is open `
    + `(LEDGER ${hold.ledger}): ${hold.why}`;
}

/** Why a paid media call may not go out for want of its chain, or null
 * (5cm): the filed chain of the piece being made, read from the job
 * folder `dir`. After the hold lifts no picture, film, 3D or sound goes
 * without one. `gate.needChain`: a test of this block itself. */
export function chainRefusal(r, model, dir, piece, gate) {
  if (gate?.[AUDIT_OPEN] && !gate.needChain) return null;
  const what = mediaOf(r, model);
  if (!what) return null;
  const why = chainFaults(piece ? readChain(dir, piece) : null);
  return why.length ? `a paid ${what} call is refused: ${why.join('; ')}`
    : null;
}
