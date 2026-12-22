// The direction step: a seat turns the approved words into the film's
// direction (metaphor, cast, palette, carrier, lock, rhythm). Its reply
// is data: parsed and bounded, then the film it would make is checked
// frame by frame. It is asked again with the faults; if it still fails,
// code's own direction is used, so no person is needed.
import fs from 'node:fs';

const ROUNDS = 3;
export const DIRECTION_MODEL = 'claude-sonnet-5-6';
const GUIDES = ['choreography', 'holds-and-ambient-motion'];
const guide = (name) => fs.readFileSync(new URL(
  `../../skills/motion-design/${name}.md`, import.meta.url), 'utf8')
  .slice(0, 3500);
const studio = (f) => import(new URL(
  `../../packages/studio/src/families/art/${f}.ts`, import.meta.url).href);

export async function directionTask(script, brand, faults = []) {
  const t = await studio('types');
  return ['You direct a 20 second vertical motion graphics film. Each of '
    + 'the client\'s systems is a character: strangers in one room who '
    + 'have never met, told apart by shape, typeface, colour and manner '
    + 'of moving. A question is carried by hand from one to the next; '
    + 'then they turn, meet and lock into one form, and the answer comes '
    + 'straight out. Make it unmistakably this client\'s, never generic.',
  `The approved words (never change them): ${JSON.stringify(script)}`,
  `The client: ${brand?.name ?? ''}${brand?.sector
    ? `, ${brand.sector}` : ''}. Brand colours: `
    + `${JSON.stringify(brand?.colours ?? {})}; keep them for ground, `
    + 'paper and accent when given.',
  'Reply with one JSON object and nothing else: {"metaphor": one '
    + 'sentence, "ground": "#rrggbb", "paper", "accent", "display": face, '
    + '"eyes": true|false, "carrier", "lock", "cast": [{"shape", "face", '
    + '"colour", "manner"}] one per system in order, "rhythm": {"meet", '
    + '"carry", "join", "cross", "close"} in beats of half a second}.',
  `Fewest beats: meet ${script.meet.systems.length + 5}, carry 10, join 6, `
    + 'cross 7, close 6; 30 seconds at most in all.',
  `shape: ${t.SHAPES.join('|')}; face and display: ${t.FACES.join('|')}; `
    + `manner: ${t.MANNERS.join('|')}; carrier: ${t.CARRIERS.join('|')}; `
    + `lock: ${t.LOCKS.join('|')}.`,
  'Eyes are how a viewer sees that they face away from one another and '
    + 'then meet: leave them off only when the business calls for gravity.',
  'Colours: every one reads clearly on the ground; strangers differ '
    + 'from one another and from the accent.',
  ...GUIDES.map(guide),
  faults.length ? `Your last direction was refused:\n- ${faults.join(
    '\n- ')}\nReturn the whole object again, mended.` : ''].join('\n\n');
}

export const jsonOf = (text) => {
  const s = String(text);
  try { return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); }
  catch { return null; }
};

/** { direction, by: 'seat' | 'code', tries: [faults of each refusal] } */
export async function directionFor({ script, brand, ask, wordmark }) {
  const { parseDirection } = await studio('direction');
  const { filmFaults } = await studio('plan');
  const tries = [];
  const faultsOf = (raw) => {
    const got = parseDirection(raw, script);
    if (!got.ok) return got;
    const faults = filmFaults({ d: got.direction, s: script, wordmark });
    return faults.length ? { ok: false, faults } : got;
  };
  for (let i = 0; ask && i < ROUNDS; i += 1) {
    let reply;
    try {
      reply = await ask({ model: DIRECTION_MODEL, step: 'make',
        task: await directionTask(script, brand, tries.at(-1)) });
    } catch (e) {
      tries.push([`the seat did not answer: ${String(e?.message ?? e)}`]);
      break;
    }
    const got = faultsOf(jsonOf(reply.text));
    if (got.ok) return { direction: got.direction, by: 'seat', tries };
    tries.push(got.faults);
  }
  const { fallbackDirection } = await studio('fallback');
  const got = faultsOf(fallbackDirection(script, brand?.colours));
  if (!got.ok) throw new Error(`no direction passes: ${got.faults.join('; ')}`);
  return { direction: got.direction, by: 'code', tries };
}
