// 5dt: the film page left the writer's ask; the answer's shape is code,
// so the ask names every field the checks and the next steps read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { guidesFor } from './lib/social-guides.mjs';
import { filmRefusal, planShots } from './lib/social-genfilm-plan.mjs';
import { preparedRefusal, PREPARED }
  from './lib/social-genfilm-prepared.mjs';
import { BEAT_KINDS } from './lib/social-genfilm-rules.mjs';
import { MODELS, FRAMINGS } from './lib/social-genfilm-models.mjs';

const ASK = guidesFor(['film'], { languages: ['en'] });
const film = () => ({
  speaker: { look: 'A woman in her thirties in a plain blouse',
    voice: { language: 'en' } },
  shots: [
    { scene: 'She stands at the counter in morning light', seconds: 5,
      line: 'Come by before nine.' },
    { scene: 'The tray slides onto the counter', seconds: 4 }] });
const dir = '/nowhere';
/** The fields the checks ask of a list whose entries are empty. */
function asked() {
  const list = { aspect: '9:16', beatSheet: { kind: 'social' }, look: {},
    story: [{}],
    storyboard: [{}], cast: [{}], clothes: [{}], places: [{}],
    props: [{}], shotList: [{ shot: 's1' }, { shot: 's2' }] };
  const f = film();
  const why = preparedRefusal(f, { dir, plan: planShots(f).shots, list });
  return why.flatMap((x) => [/ has no (\w+)$/.exec(x)?.[1],
    /states no (\w+)/.exec(x)?.[1]]).filter(Boolean);
}

test('the film ask names every field the checks require', () => {
  const need = ['shots', 'scene', 'seconds', 'line', 'speaker', 'voice',
    'language', 'prepared', 'script', ...PREPARED, ...BEAT_KINDS,
    ...MODELS, ...FRAMINGS, ...asked(), 'pace', 'acts', 'secondsAShot',
    'sound', 'music', 'speech', 'refs', 'job', 'blender', 'placement',
    'person', 'none', 'reason', 'aspect'];
  assert.deepEqual([...new Set(need)].filter((w) =>
    !new RegExp(`\\b${w}\\b`).test(ASK)), []);
});

test('a film written to the ask passes; only made files are missing', () => {
  const f = film();
  assert.deepEqual(filmRefusal(f), []);
  const shot = (id, speech, person) => ({ shot: id, action: 'the tray moves',
    camera: 'locked off', lens: '50 mm', framing: 'medium', person,
    ...(person ? { placement: 'centre' } : {}),
    sound: { music: 'none', speech },
    refs: [{ name: 'counter', job: 'the place' }],
    blender: { none: 'nothing moves fast' }, model: MODELS[0],
    reason: 'the default' });
  const none = { none: 'no one is in it' };
  const list = { aspect: '9:16',
    beatSheet: { kind: 'social', pace: 'one line, then bread' },
    story: [{ line: 'bread is out', place: 'bakery' }],
    look: { light: 'window', colour: 'warm', lens: '50 mm',
      texture: 'clean' },
    storyboard: [{ beat: '1', who: 'baker', size: 'medium',
      camera: 'locked off' }],
    cast: [{ role: 'baker' }], clothes: [{ who: 'baker', wear: 'apron' }],
    places: [{ name: 'bakery' }], props: none,
    shotList: [shot('s1', 'Come by before nine.', true),
      shot('s2', 'none', false)] };
  const why = preparedRefusal(f, { dir, plan: planShots(f).shots, list });
  assert.deepEqual(why.filter((x) => !/file \(none\) is not on file|testTake/
    .test(x)), []);
});
