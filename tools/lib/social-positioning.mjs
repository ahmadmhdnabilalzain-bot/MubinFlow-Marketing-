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

// the cover's person, unless the client asks for someone else there
const OTHERS = /\b(open|cover|start)\w*\b[^.!?]*\b(customers?|clients?)\b/i;

function contrastFaults(campaign, filed, { opening, used = [] }) {
  const at = filed.findIndex((x) => bare(x) === bare(campaign.difference));
  if (at < 0) {
    return ['campaign.difference is not one of the filed differences: copy '
      + 'one of these word for word and build the piece so it is seen: '
      + filed.map((x) => JSON.stringify(x)).join(' | ')];
  }
  if (opening && at > 0) {
    return ['the opening piece stands on a side point: build it on the main '
      + `contrast, today's first line against ${JSON.stringify(filed[0])}`];
  }
  const taken = used.map(bare);
  const free = filed.some((x) => !taken.includes(bare(x)));
  return !opening && free && taken.includes(bare(filed[at]))
    ? ['an earlier piece already stands on this difference: take another']
    : [];
}

function castFaults(campaign, { asked = '' }) {
  const { who, at } = campaign.opens ?? {};
  if (['buyer', 'team'].includes(who) && at === 'workplace') return [];
  if (OTHERS.test(asked)) return [];
  return ['the cover must show the buyer or their own team at their own '
    + 'place of work (`campaign.opens`: {"who": "buyer" or "team", "at": '
    + '"workplace"}); their customer may appear in later frames'];
}

/** Why the campaign does not start from the buyer yet. Nothing is asked
 * of an order with no whole positioning: it waits before it is written. */
export function positioningFaults(campaign, p, set = {}) {
  if (!complete(p) || !campaign) return [];
  const out = [];
  for (const [k, say] of [['buyer', 'who buys'],
    ['today', 'what they put up with now']]) {
    if (!String(campaign[k] ?? '').trim()) out.push(`campaign.${k} is `
      + `empty: say ${say}, from the brief's \`positioning\``);
  }
  const filed = linesOf(p.difference).map((x) => x.say);
  out.push(...contrastFaults(campaign, filed, set),
    ...castFaults(campaign, set));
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
// a list the client left open ("and many more") is never counted
const COUNTED = new RegExp('\\b((two|three|four|five|\\d+) (separate )?'
  + '(systems|tools|places|apps|records|programs)|typed (twice|three times|'
  + 'four times))\\b', 'i');

export function claimFaults(w, p) {
  if (!complete(p)) return [];
  const all = wordsOfPiece(w).join('\n');
  const out = BOASTS.filter(([re]) => re.test(all))
    .map(([re, why]) => `"${re.exec(all)[0]}" ${why}`);
  const offStore = linesOf(p.notYet).some((x) => STORE.test(x.say));
  if (offStore && STORE.test(all)) out.push(`"${STORE.exec(all)[0]}": `
    + 'the app is not on a store yet, so never say or hint that it is');
  if (/never say portal/i.test(JSON.stringify(p.notYet ?? ''))
    && /\bportals?\b/i.test(wordsOfPiece(w))) {
    out.push('never say portal: the clients get "their own app"');
  }
  if (/many more/i.test(JSON.stringify(p.today ?? ''))
    && COUNTED.test(wordsOfPiece(w))) {
    out.push('the client\'s list of systems is open ("and many more"): put '
      + 'never a number on it; name them, or say every one');
  }
  return out;
}
