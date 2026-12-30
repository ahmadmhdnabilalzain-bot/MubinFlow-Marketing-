// People in a generated film against the owner's bar (LEDGER 4zj, 4ox):
// the video viewer writes what each shot shows of its people, and a
// judge seat weighs those words against the same bar as a picture. No
// frame is cut for any model. A shot that looks made never reaches the
// client; the judge sees shots before captions and screens are laid on.
import { aloneOf } from './strict-answer.mjs';
import fs from 'node:fs';
import { meteredAsk } from './people-read.mjs';
import { ADULTS, adultsSeen, BAR } from './people-judge.mjs';
import { sawPeople } from './motion-people.mjs';
import { judged } from './people-shoot.mjs';
import { watchPeople } from './motion-people.mjs';

const unread = (why) => Object.assign(new Error(`${why}, so nobody looked `
  + 'at the shot'), { unreadable: true });

const TASK = (seen) => `${BAR}You did not see the film. A viewer who did `
  + 'wrote down what its people look like; it judged nothing. Would a person '
  + 'scrolling take these people for real? Answer no only for a tell a '
  + 'viewer would notice (waxy or embossed skin, dead eyes, painted hair, '
  + 'wrong anatomy, a second copy of a person, warping, lips off the sound, '
  + 'garbled words). Answer one JSON object only: {"believed":true|false,'
  + '"tells":[{"where","tell"}],"change":"the words to add to the prompt so '
  + 'the next take has none of them"}.\n\nWHAT WAS SEEN:\n'
  + seen.map((x) => `- ${x}`).join('\n');

async function described(watch, file) {
  const got = await watch(file);
  if (!sawPeople(got)) throw unread('the viewer described no person');
  return got;
}

<<<<<<< HEAD
/** The judge's answer, where it gave one. */
export const peopleSaid = (text) => aloneOf(String(text)) ?? undefined;

async function verdict(ask, model, seen) {
||||||| merged common ancestors
async function verdict(ask, model, seen) {
=======
async function verdict(ask, model, seen, renderModel) {
>>>>>>> origin/claude/w-fourth-join
  const r = await ask({ channel: 'people-judge',
<<<<<<< HEAD
    step: 'judge', model, task: TASK(seen), files: [] });
  const a = peopleSaid(r.text);
  if (!a) throw unread('the judge gave no answer to read');
||||||| merged common ancestors
    step: 'judge', model, task: TASK(seen), files: [] });
  let a;
  try { a = JSON.parse(/\{[\s\S]*\}/.exec(String(r.text))[0]); } catch {
    throw unread('the judge gave no answer to read');
  }
=======
    step: 'judge', model, task: TASK(seen), files: [],
    ...(renderModel ? { renderModels: [renderModel] } : {}) });
  let a;
  try { a = JSON.parse(/\{[\s\S]*\}/.exec(String(r.text))[0]); } catch {
    throw unread('the judge gave no answer to read');
  }
>>>>>>> origin/claude/w-fourth-join
  if (typeof a.believed !== 'boolean') throw unread('the judge gave no '
    + 'verdict');
  return a;
}

/** The port: `{ believed, change }` of one shot. `watch(file)` is the
 * video viewer; `ask` the judge seat, on `model`. */
export const looksRealDoor = ({ watch, ask, model }) => async (
  file, _seconds, renderModel) => {
  const got = await judged((f) => described(watch, f), file);
  if (got.youngest === 'nobody') return { believed: true };
  const a = await judged((s) => verdict(ask, model, s, renderModel),
    got.seen);
  // `change` steers the remake; `words` are what a talk may quote
  const words = a.change || (a.tells ?? [])
    .map((t) => `${t.where}: ${t.tell}`).join('; ');
  // `underage`: the change is the code's line, never quoted as the judge's
  if (!adultsSeen(got)) {
    return { believed: false, underage: true, change: ADULTS, words };
  }
  return { believed: a.believed, change: words, words };
};

/** The model a film's shots are made on when a call names none. */
const FILM_MODEL = 'happy_wan';

/** The real viewer and judge seat of an order; the judge reads the
 * guide of each film model it judges (`send` replaces the model). */
export function filmJudges({ job, dir, send }) {
  const seat = meteredAsk(job, undefined, send);
  return { watch: (file, prompt) => watchPeople(file, { job, dir,
    step: 'social-film-people', role: 'film-editor', use: 'video-notes',
    service: 'social-content' }, prompt),
  async ask(call) {
    const { loopConfig, loopModels } = await import(
      './gen-loop-config.mjs');
    return seat({ actions: ['judge:film-shot'],
      renderModels: [FILM_MODEL], ...call,
      model: loopModels(loopConfig()).review });
  } };
}

/** '' when every shot passes, else why the film is stopped. Every shot
 * is looked at, and the store is told which were refused. A refused
 * extension that holds its source takes the source shot with it. */
export async function shotsLookMade(made, d, keep) {
  if (!d.looksReal) return '';
  const ok = [], no = [], why = [];
  for (const [i, s] of made.entries()) {
    if (s.absorbed || d.refusals?.passed(s.file)) continue;
<<<<<<< HEAD
    const had = d.refusals?.verdictOf(s.file, s.seconds);
    const v = had ?? await d.looksReal(s.file, s.seconds);
    // a no with its reason is on file; a yes is kept by `judged`
    if (!had && !v.believed && v.change) d.refusals?.saw(s.file, s.seconds, v);
    const ruled = await d.talk?.heard({ key: s.talk, verdict: v,
      bytes: fs.readFileSync(s.file), carried: s.carried });
||||||| merged common ancestors
    const v = await d.looksReal(s.file, s.seconds);
    const ruled = await d.talk?.heard({ key: `film ${s.id}`, verdict: v,
      bytes: fs.readFileSync(s.file) });
=======
    const v = await d.looksReal(s.file, s.seconds, s.model);
    const ruled = await d.talk?.heard({ key: `film ${s.id}`, verdict: v,
      bytes: fs.readFileSync(s.file) });
>>>>>>> origin/claude/w-fourth-join
    if (v.believed) { ok.push(s); continue; }
    const also = s.holdsSource && made[i - 1] ? [made[i - 1], s] : [s];
    no.push(...also.map((x) => ({ id: x.id, scene: x.scene, talk: x.talk,
      why: v.change ?? '' })));
    why.push(`shot ${s.id} looks made: ${v.change ?? ''}${
      ruled ? `; ruled: ${ruled}` : ''}`);
  }
  // `keep(shot, why)` says which refused takes stay paid for
  const kept = keep ? no.map((x) => ({ ...x, keep: keep(x, x.why) })) : no;
  d.refusals?.judged({ ok, no: kept });
  // a shot with an open talk holds the film, whatever else passed
  // a shot left out still holds the film while its own talk is open
  if (!why.length) return (d.talk?.problems(made.map((s) => s.talk)) ?? [])
    .join('; ');
  const text = why.join('; ');
  return keep ? { text, no } : `${text} (LEDGER 4zj), so the film is not `
    + 'shown';
}
