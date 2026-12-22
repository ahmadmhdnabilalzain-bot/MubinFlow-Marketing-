// The script of a story film before any clip is paid for: ideas with the
// buyer's seat, then a shot-by-shot script through the loop, held to the
// checks below, then the buyer's reading. The owner approves it first.
import { buyerFaults, buyerReader } from './social-buyer.mjs';
import { ideaChooser } from './social-ideas-first.mjs';
import { adultsOnly } from './people-age.mjs';

export const RULES = 'Write the shooting script of one vertical cinematic '
  + 'reel of 20 to 30 seconds, in English, for brand awareness. A film, not '
  + 'an advert: real places of the UAE at real hours, light that tells the '
  + 'time, very few words, sound carries the story. The phone alarm is the '
  + 'motif: it interrupts, multiplies, and its absence is the ending. One '
  + 'main person throughout, an ordinary woman in her thirties, modest '
  + 'dress, few others. Vary shot sizes and angles, cut on action. Nobody '
  + 'talks to the camera. Music only if it earns its place. Each shot 2 to '
  + '5 seconds, 6 to 9 shots. Every shot shows her or her hand, except the '
  + 'one product shot of 2 to 3 seconds, which is a real screen of the '
  + 'system (set "screen" true and leave "still" empty). The last shot '
  + 'carries the closing line and "Book a demo". No readable text in any '
  + 'generated picture: a phone screen there is only its light. Name no '
  + 'brand, no price, no app store, and no figure but the filed ones '
  + '(renewals flagged 45, 30 and 15 days ahead, quotes prepared). Answer '
  + 'one JSON object only: {"title":"","shots":[{"seconds":3,"hour":"",'
  + '"place":"","size":"close","angle":"","action":"","sound":"",'
  + '"alarm":true,"words":"spoken words or empty","text":"on-screen text '
  + 'or empty","screen":false,"still":"one full photographic prompt of the '
  + 'first frame: her, place, hour, light, shot size, angle, action"}],'
  + '"caption":""}.';

/** What a script must hold; [] when it does. */
export function scriptChecks(s) {
  const shots = s?.shots ?? [];
  if (!shots.length) return ['no shots'];
  const total = shots.reduce((n, x) => n + Number(x.seconds || 0), 0);
  const all = shots.flatMap((x) => [x.words, x.text]).concat(s.caption)
    .filter(Boolean).join(' ');
  const screens = shots.filter((x) => x.screen);
  const spoken = shots.map((x) => x.words ?? '').join(' ').trim();
  return [
    (total < 20 || total > 30) && `runs ${total} s, not 20 to 30`,
    (shots.length < 6 || shots.length > 9) && `${shots.length} shots`,
    shots.some((x) => x.seconds < 2 || x.seconds > 5)
      && 'a shot is under 2 s or over 5 s',
    (screens.length !== 1 || screens[0].seconds > 3)
      && 'the product shows once, for 2 to 3 s',
    /app ?store|\bAED\b|\bdirhams?\b|%|compliant|certified/i.test(all)
      && 'a store, a price, a figure or a claim we may not say',
    (all.match(/\b\d+\b(?!\s*(a\.?m|p\.?m|:))/gi) ?? [])
      .some((n) => !['45', '30', '15', '5'].includes(n))
      && 'a figure that is not filed',
    !/book a demo/i.test(`${shots.at(-1).text} ${shots.at(-1).words}`)
      && 'the last shot does not say Book a demo',
    shots.filter((x) => x.alarm).length < 3 && 'the alarm is not the motif',
    shots.at(-1).alarm && 'the alarm still sounds at the end',
    spoken.split(/\s+/).filter(Boolean).length > 30 && 'too many words',
    shots.some((x) => !x.screen && !x.still) && 'a shot has no first frame',
  ].filter(Boolean);
}

const read = (text) => JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]);

/** `ports`: { ask (the seat), write(task) (the loop's text), brief,
 * onFile }. Returns { ideas, script, reading }. At most two rewrites. */
export async function writeFilmScript({ ask, write, brief, onFile }) {
  let ideas;
  const chosen = await ideaChooser(ask)({ brief, kind: 'cinematic reel of '
    + '20 to 30 seconds, one story in shots', opening: false, used: [],
  request: `Start from this filed idea; better it if you can: "${onFile}". `
    + 'The film must not repeat a walk through an office or an introduction '
    + 'of the product.', door: (_s, _r, fn) => fn(),
  onChoice: (x) => { ideas = x; } });
  const base = `${chosen}\n<filed>${brief.facts.proof
    ? JSON.stringify(brief.facts.proof) : 'renewals flagged at 45, 30 and '
    + '15 days, quotes prepared'}</filed>`;
  let script, why = [];
  for (let n = 0; n < 3; n += 1) {
    const again = why.length ? `\n\nTurned away: ${why.join('; ')}. Before: ${
      JSON.stringify(script)}` : '';
    script = read(await write(`${RULES}\n\n${base}${again}`));
    why = scriptChecks(script);
    if (!why.length) break;
  }
  if (why.length) throw new Error(`the script was not accepted: ${why}`);
  for (const x of script.shots) adultsOnly(x.still ?? '');
  const reading = await readScript({ ask, brief, script });
  return { ideas, script, reading, base };
}

/** The buyer's reading of a script, as of any piece. */
export const readScript = ({ ask, brief, script }) => buyerReader(ask)({
  positioning: brief.positioning, w: { picture: script.shots[0].action,
    film: { shots: script.shots.map((x) => ({ scene: `${x.hour}, ${
      x.place}: ${x.action}. Sound: ${x.sound}`,
    line: [x.words, x.text].filter(Boolean).join(' / ') })) },
    caption: { en: script.caption } } });

/** One rewrite on what the buyer's reading asks, held to the same
 * checks; the old script stays when the new one breaks a rule. */
export async function mendScript({ ask, write, brief, got }) {
  const asks = buyerFaults(got.reading);
  if (!asks.length) return got;
  const task = `${RULES}\n\n${got.base}\n\nThe buyer read this script: `;
  const script = read(await write(`${task}${JSON.stringify(got.script)}`
    + `\nMend exactly this and keep `
    + `the rest: ${asks.join('; ')}`));
  const why = scriptChecks(script);
  if (why.length) return { ...got, mendRefused: why };
  return { ...got, script, first: got.script, firstReading: got.reading,
    reading: await readScript({ ask, brief, script }) };
}
