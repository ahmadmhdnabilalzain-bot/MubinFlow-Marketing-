// The script of a story film before any clip is paid for: ideas with the
// buyer's seat, a shot-by-shot script through the loop, checks, then the
// buyer's reading. Every value of a client comes from its order: profile
// facts, the chosen idea and what the writer casts for it. The owner
// approves the script before the film is made.
import { adultsOnly, MIN_AGE } from './people-age.mjs';
import { buyerFaults, buyerReader } from './social-buyer.mjs';
import { ideaChooser } from './social-ideas-first.mjs';

const says = (brief) => Object.values(brief.facts ?? {}).flat()
  .filter((f) => f?.say);
const digits = (text) => String(text).match(/\b\d+\b/g) ?? [];

/** What the film must be held to, read from the order's own brief. */
export function filmOrder(brief, { seconds = [20, 30] } = {}) {
  const facts = says(brief);
  const all = [brief.offer, ...facts.map((f) => f.say)].join(' ');
  return { business: brief.business, seconds,
    offer: brief.offer,
    buyer: brief.positioning?.buyer?.say ?? '',
    facts: facts.filter((f) => !/\.png$/.test(f.source ?? ''))
      .map((f) => f.say),
    screens: facts.filter((f) => /\.(png|jpe?g|webp)$/.test(f.source ?? '')),
    figures: new Set(digits(all)),
    cta: brief.cta ?? /\b(Book|Request|Order|Visit|Call) (a |an |us )?\w+/
      .exec(all)?.[0] ?? '',
    never: brief.mustNotSay ?? [], rules: brief.claimRules ?? [] };
}

/** The writer's rules for this order. */
export const rulesOf = (f) => 'Write the shooting script of one vertical '
  + `cinematic reel of ${f.seconds.join(' to ')} seconds, in English, for `
  + `${f.business}. Buyer: ${f.buyer}. A film, not an advert: real places `
  + 'of the UAE at real hours, light that tells the time, very few words, '
  + 'sound carries the story. One recurring sight or sound from the chosen '
  + 'idea is the motif, and its absence at the end is the ending. One main '
  + 'person throughout, an ordinary adult of this trade, modest dress, few '
  + 'others. Vary shot sizes and angles, cut on action. Nobody talks to the '
  + 'camera. No bunch of keys, no drama with a phone call. Each shot 2 to 5 '
  + 'seconds, 6 to 9 shots. Every filmed shot shows the person or their '
  + `hand. ${f.screens.length ? 'One product shot of 2 to 3 seconds is a '
    + `real screen: set "screen" to one of these files and leave "still" `
    + `empty: ${f.screens.map((s) => `${s.source} (${s.say})`).join('; ')}. `
    : 'There is no real screen on file: set "screen" to "". '}The last shot `
  + `carries the closing line${f.cta ? ` and "${f.cta}"` : ''}. No readable `
  + 'text in a generated picture. No price, no compliance claim, and no '
  + `figure that is not in the facts. Never say: ${f.never.join('; ')}. `
  + `${f.rules.join(' ')} Answer one JSON object only: {"title":"","motif":"",`
  + '"person":{"who":"a short description","age":0},"cta":"","shots":'
  + '[{"seconds":3,"hour":"","place":"","size":"","angle":"","action":"",'
  + '"sound":"","motif":true,"words":"","text":"","screen":"","still":"one '
  + 'full photographic prompt of the first frame"}],"caption":""}.';

/** What a script must hold for this order; [] when it does. */
export function scriptChecks(s, f) {
  const shots = s?.shots ?? [];
  if (!shots.length) return ['no shots'];
  const total = shots.reduce((n, x) => n + Number(x.seconds || 0), 0);
  const all = shots.flatMap((x) => [x.words, x.text]).concat(s.caption)
    .filter(Boolean).join(' ');
  const seen = shots.map((x) => `${x.action} ${x.still}`).join(' ');
  const screens = shots.filter((x) => x.screen);
  const spoken = shots.map((x) => x.words ?? '').join(' ').trim();
  const untimed = all.replace(/\b\d{1,2}(:\d\d)? ?[ap]\.?m\.?|\b\d\d:\d\d\b/gi,
    '');
  const [low, high] = f.seconds;
  const end = `${shots.at(-1).text} ${shots.at(-1).words}`;
  return [
    (total < low || total > high) && `runs ${total} s, not ${low} to ${high}`,
    (shots.length < 6 || shots.length > 9) && `${shots.length} shots`,
    shots.some((x) => x.seconds < 2 || x.seconds > 5)
      && 'a shot is under 2 s or over 5 s',
    f.screens.length && (screens.length !== 1 || screens[0].seconds > 3
      || !f.screens.some((x) => x.source === screens[0].screen))
      && 'the product shows once, 2 to 3 s, on a filed screen',
    !f.screens.length && screens.length && 'there is no filed screen',
    /app ?store|\bAED\b|\bdirhams?\b|%|compliant|certified/i.test(all)
      && 'a store, a price or a claim we may not say',
    digits(untimed).some((n) => !f.figures.has(n))
      && 'a figure that is not filed',
    f.cta && !end.toLowerCase().includes(f.cta.toLowerCase())
      && `the last shot does not say ${f.cta}`,
    (!s.motif || shots.filter((x) => x.motif).length < 3)
      && 'there is no motif in three shots',
    shots.at(-1).motif && 'the motif is still there at the end',
    !(s.person?.who && Number.isInteger(s.person.age)
      && s.person.age >= MIN_AGE) && 'no adult person is cast',
    spoken.split(/\s+/).filter(Boolean).length > 30 && 'too many words',
    shots.some((x) => !x.screen && !x.still) && 'a shot has no first frame',
    /\b(bunch of|car|vehicle) keys\b/i.test(seen) && 'keys, a cliche',
  ].filter(Boolean);
}

const read = (text) => JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]);

/** The buyer's reading of a script, as of any piece. */
export const readScript = ({ ask, brief, script }) => buyerReader(ask)({
  positioning: brief.positioning, w: { picture: script.shots[0].action,
    film: { shots: script.shots.map((x) => ({ scene: `${x.hour}, ${
      x.place}: ${x.action}. Sound: ${x.sound}`,
    line: [x.words, x.text].filter(Boolean).join(' / ') })) },
    caption: { en: script.caption } } });

/** `ask` the seat, `write(task)` the loop's text, `onFile` an idea filed
 * to start from, if any. Returns { ideas, script, reading, base }. */
export async function writeFilmScript({ ask, write, brief, onFile }) {
  const f = filmOrder(brief);
  let ideas;
  const chosen = await ideaChooser(ask)({ brief, kind: 'cinematic reel of '
    + `${f.seconds.join(' to ')} seconds, one story in shots`,
  opening: false, used: [], request: onFile && 'Start from this filed idea; '
    + `better it if you can: "${onFile}".`, door: (_s, _r, fn) => fn(),
  onChoice: (x) => { ideas = x; } });
  const base = `${chosen}\n<facts>${JSON.stringify(f.facts)}</facts>`;
  let script, why = [];
  for (let n = 0; n < 3; n += 1) {
    const again = why.length ? `\n\nTurned away: ${why.join('; ')}. Before: ${
      JSON.stringify(script)}` : '';
    script = read(await write(`${rulesOf(f)}\n\n${base}${again}`));
    why = scriptChecks(script, f);
    if (!why.length) break;
  }
  if (why.length) throw new Error(`the script was not accepted: ${why}`);
  for (const x of script.shots) adultsOnly(x.still ?? '');
  const reading = await readScript({ ask, brief, script });
  return { ideas, script, reading, base };
}

/** One rewrite on what the buyer's reading asks, held to the same
 * checks; the old script stays when the new one breaks a rule. */
export async function mendScript({ ask, write, brief, got }) {
  const asks = buyerFaults(got.reading);
  if (!asks.length) return got;
  const f = filmOrder(brief);
  const task = `${rulesOf(f)}\n\n${got.base}\n\nThe buyer read this script: `;
  const script = read(await write(`${task}${JSON.stringify(got.script)}`
    + `\nMend exactly this and keep the rest: ${asks.join('; ')}`));
  const why = scriptChecks(script, f);
  if (why.length) return { ...got, mendRefused: why };
  return { ...got, script, first: got.script, firstReading: got.reading,
    reading: await readScript({ ask, brief, script }) };
}
