// Who a piece is selling to (LEDGER 4zd): the buyer, what they put up
// with today, what it costs them and what is different here. Filed as
// {say, source} lines ({buyer, today, cost, difference, access?, notYet?}),
// never made up. The writer starts from it, and a piece that lands no
// filed difference, or reaches for drama or a boast, goes back.

/** What must be known before a word is written. */
export const FIELDS = ['buyer', 'today', 'cost', 'difference'];

const said = (x) => typeof x?.say === 'string' && x.say.trim() !== '';
const linesOf = (x) => [x ?? []].flat().filter(said);

/** The parts of a positioning nothing was filed for. */
export const missingPositioning = (p) => FIELDS
  .filter((k) => !linesOf(p?.[k]).length);

const complete = (p) => !missingPositioning(p).length;

/** Refuses to write for an order whose buyer is not known. */
export function requirePositioned(p) {
  const miss = missingPositioning(p);
  if (miss.length) throw new Error('nothing is written without a filed '
    + `positioning: no ${miss.join(', ')}`);
}

const bare = (s) => String(s ?? '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// fear and emergencies, unless they are what this client sells
const DRAMA = ['crash', 'crashed', 'accident', 'emergency', 'ambulance',
  'panic', 'disaster', 'nightmare', 'dreads', 'terrified'];

function dramaIn(campaign, p) {
  const trade = bare(linesOf(p.difference).map((x) => x.say).join(' '));
  const scene = bare([campaign.idea, campaign.because,
    ...Object.values(campaign.scene ?? {})].join(' ')).split(' ');
  return DRAMA.filter((w) => scene.includes(w) && !trade.includes(w));
}

/** Why the campaign does not start from the buyer yet. Nothing is asked
 * of an order with no whole positioning: it waits before it is written. */
export function positioningFaults(campaign, p) {
  if (!complete(p) || !campaign) return [];
  const out = [];
  for (const [k, say] of [['buyer', 'who buys'],
    ['today', 'what they put up with now']]) {
    if (!String(campaign[k] ?? '').trim()) out.push(`campaign.${k} is `
      + `empty: say ${say}, from the brief's \`positioning\``);
  }
  const filed = linesOf(p.difference).map((x) => x.say);
  if (!filed.some((x) => bare(x) === bare(campaign.difference))) {
    out.push('campaign.difference is not one of the filed differences: '
      + 'copy one of these word for word and build the piece so it is '
      + `seen: ${filed.map((x) => JSON.stringify(x)).join(' | ')}`);
  }
  const drama = dramaIn(campaign, p);
  if (drama.length) out.push(`the idea leans on drama (${drama.join(', ')}`
    + '): no emergencies, accidents or fear. Choose a scene that shows '
    + 'the difference in an ordinary working day');
  return out;
}

const textsOf = (v) => (typeof v === 'string' ? [v]
  : Object.values(v ?? {}).flatMap(textsOf));

/** Every word a reader of the piece meets. */
export const wordsOfPiece = (w) => textsOf([w.caption, w.design?.copy,
  (w.design?.slides ?? []).map(({ picture: _p, screen: _s, ...x }) => x),
  w.adScript, w.motion?.props, w.film?.shots?.map((s) => s.line),
  w.film?.script?.map((s) => s.line ?? s)]);

const BOASTS = [[new RegExp('\\bthe (only|first|best) (system|platform|app|'
  + 'software|solution|one)\\b', 'i'), 'claims to be the only, the first or '
  + 'the best: show the strength by the contrast with today instead'],
[/\b(no\.? ?1|number one|leading) \w/i, 'claims a rank no line holds']];
const STORE = /app ?store|google play|play store|download (the|your) app/i;

/** Claims the client's filed limits or plain honesty refuse. */
export function claimFaults(w, p) {
  if (!complete(p)) return [];
  const all = wordsOfPiece(w).join('\n');
  const out = BOASTS.filter(([re]) => re.test(all))
    .map(([re, why]) => `"${re.exec(all)[0]}" ${why}`);
  const offStore = linesOf(p.notYet).some((x) => STORE.test(x.say));
  if (offStore && STORE.test(all)) out.push(`"${STORE.exec(all)[0]}": `
    + 'the app is not on a store yet, so never say or hint that it is');
  return out;
}
