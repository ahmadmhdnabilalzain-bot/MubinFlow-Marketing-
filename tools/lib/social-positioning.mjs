// Who a piece is selling to (LEDGER 4zd): the buyer, what they put up
// with today, what it costs them and what is different here. Filed as
// {say, source} lines ({buyer, today, cost, difference, access?, notYet?}),
// never made up. The writer starts from it, and a piece that lands no
// filed difference, or claims what nothing holds, goes back.
import { brandFaults, isOwnPositioning } from './brand-rules.mjs';
import { textClaims } from './social-claims.mjs';
import { filmWords, motionClaimWords, scriptWords }
  from './social-script-words.mjs';

/** What must be known before a word is written. */
export const FIELDS = ['buyer', 'today', 'cost', 'difference'];

const said = (x) => typeof x?.say === 'string' && x.say.trim() !== '';
const linesOf = (x) => [x ?? []].flat().filter(said);

/** The parts of a positioning nothing was filed for. */
export const missingPositioning = (p) => FIELDS
  .filter((k) => !linesOf(p?.[k]).length);

const complete = (p) => !missingPositioning(p).length;

const bare = (s) => String(s ?? '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// the client's wish wins over the order of strengths: with their words in
// hand, any filed difference may carry the piece, or the one they named
function contrastFaults(campaign, filed, { opening, used = [], asked,
  wanted }) {
  const lands = bare(campaign.difference);
  const all = [...filed, ...(wanted ? [wanted] : [])];
  const at = all.findIndex((x) => bare(x) === lands);
  if (at < 0) {
    return ['campaign.difference is not one of the filed differences: copy '
      + 'one of these word for word and build the piece so it is seen: '
      + all.map((x) => JSON.stringify(x)).join(' | ')];
  }
  if (wanted && lands !== bare(wanted)) {
    return [`the client wants the piece on ${JSON.stringify(wanted)}`];
  }
  if (asked || wanted) return [];
  if (opening && at > 0) {
    return ['the opening piece stands on a side point: build it on the main '
      + `contrast, today's first line against ${JSON.stringify(filed[0])}`];
  }
  const taken = used.map(bare);
  const free = filed.some((x) => !taken.includes(bare(x)));
  return !opening && free && taken.includes(lands)
    ? ['an earlier piece already stands on this difference: take another']
    : [];
}

// the buyer is whoever the profile says, in the place this happens to
// them; someone else opens the piece only when the client asks for it
const OTHERS = /\b(open|cover|start)\w*\b[^.!?]*\b(customers?|clients?)\b/i;

function castFaults(campaign, { asked = '' }) {
  const { who, at } = campaign.opens ?? {};
  if (['buyer', 'team'].includes(who) && String(at ?? '').trim()) return [];
  if (OTHERS.test(asked)) return [];
  return ['the cover must show the buyer, or the people with them, where '
    + 'this moment happens to them (`campaign.opens`: {"who": "buyer" or '
    + '"team", "at": the place}); others may appear in later frames'];
}

/** Why the campaign does not start from the buyer yet. Nothing is asked
 * of a positioning that is not whole. */
export function positioningFaults(campaign, p, set = {}) {
  if (!complete(p) || !campaign) return [];
  const out = [];
  for (const [k, say] of [['buyer', 'who buys'],
    ['today', 'what they put up with now']]) {
    if (!String(campaign[k] ?? '').trim()) out.push(`campaign.${k} is `
      + `empty: say ${say}, from the brief's \`positioning\``);
  }
  const filed = linesOf(p.difference).map((x) => x.say);
  return [...out, ...contrastFaults(campaign, filed, set),
    ...castFaults(campaign, set)];
}

const textsOf = (v) => (typeof v === 'string' ? [v]
  : Object.values(v ?? {}).flatMap(textsOf));

/** Every word a reader of the piece meets. */
export const wordsOfPiece = (w) => textsOf([w.caption, w.design?.copy,
  (w.design?.slides ?? []).map(({ picture: _p, screen: _s, ...x }) => x),
  scriptWords(w.adScript), motionClaimWords(w.motion), filmWords(w.film)])
  .filter((t) => !/^(#[0-9a-f]{3,8}|[a-z0-9]+([-_./][a-z0-9]+)+)$/i
    .test(t));

const STORE = /app ?store|google play|play store|download (the|your) app/i;

// a list the client left open ("and many more") is never counted
const COUNTED = new RegExp('\\b((two|three|four|five|\\d+) (separate )?'
  + '(systems|tools|places|apps|records|programs)|typed (twice|three times|'
  + 'four times))\\b', 'i');

/** Claims the client's filed limits or plain honesty refuse: figures and
 * ranks against what is on file, in both languages. */
export function claimFaults(w, p, brief) {
  const words = wordsOfPiece(w);
  const all = words.join('\n');
  const out = [...textClaims(all, p, brief),
    ...(isOwnPositioning(p) ? brandFaults(all) : [])];
  const offStore = linesOf(p?.notYet).some((x) => STORE.test(x.say));
  if (offStore && STORE.test(all)) out.push(`"${STORE.exec(all)[0]}": `
    + 'the app is not on a store yet, so never say or hint that it is');
  if (/never say portal/i.test(JSON.stringify(p?.notYet ?? ''))
    && /\bportals?\b/i.test(words)) {
    out.push('never say portal: the clients get "their own app"');
  }
  if (/many more/i.test(JSON.stringify(p?.today ?? ''))
    && COUNTED.test(words)) {
    out.push('the client\'s list of systems is open ("and many more"): put '
      + 'never a number on it; name them, or say every one');
  }
  return out;
}
