// Prompt to plan (W-PLAN-TRACE, step 3): each prompt a shot is sent
// with keeps its shot id, and a free check confirms what the plan asked
// reached it (subject and action, camera, lens, light, the line, the
// held pictures, the end frame) and that nothing the plan did not ask
// for was added: no further person, no words to show on screen. The
// check rebuilds the prompt from the plan with the same builders and
// names every word the sent prompt holds beyond it. No call is made.
import { lookOf, LENS, LIGHT, MOVE, lookRefusal }
  from './social-genfilm-look.mjs';
import { shotPrompt } from './social-genfilm-plan.mjs';
import { bindText, personText } from './social-genfilm-refs.mjs';
import { addedWords, coverage, PEOPLE, WRITING, wordsOf }
  from './plan-words.mjs';

const peopleIn = (t) => wordsOf(t, { stop: false })
  .filter((w) => PEOPLE.has(w)).length;
const bare = (t) => String(t).trim().replace(/[.!?]+$/, '');

/** The prompt the plan alone asks for: the writer's scene completed by
 * the look, the shot's own sentences, the held pictures bound. A retake
 * suffix (the words after the completed scene) is the retake's own. */
export function expectedPrompt({ s, film, planned }) {
  const done = lookOf(planned.scene, { spoken: s.spoken,
    seconds: s.seconds, extend: s.extends === true }).text;
  const tail = s.scene.startsWith(done) ? s.scene.slice(done.length).trim()
    : '';
  const p = shotPrompt({ ...s, scene: tail ? `${done} ${tail}` : done },
    personText(film.speaker), film.shape);
  const bind = s.with.length ? bindText(film, s) : '';
  return bind ? `${bind} ${p}` : p;
}

function reachedFaults({ s, planned, prompt, call, voiceText }) {
  const at = `shot ${s.id}`;
  const out = [];
  if (!prompt.includes(bare(planned.scene))) out.push(`${at}: the scene `
    + 'of the plan (subject and action) did not reach the prompt');
  for (const k of ['subject', 'action', 'camera', 'light']) {
    if (planned[k] !== undefined && coverage(planned[k], prompt) < 1) {
      out.push(`${at}: the plan's ${k} "${planned[k]}" did not reach the `
        + 'prompt');
    }
  }
  if (!s.extends) {
    if (!MOVE.test(prompt)) out.push(`${at}: no camera move in the prompt`);
    if (!LENS.test(prompt)) out.push(`${at}: no lens in the prompt`);
    if (!LIGHT.test(prompt)) out.push(`${at}: no light in the prompt`);
  }
  if (s.spoken && !String(voiceText ?? '').includes(planned.line.trim())) {
    out.push(`${at}: the planned line is not in the voice the shot is `
      + 'made with');
  }
  if (s.with.length && (call.refs ?? []).length !== s.with.length) {
    out.push(`${at}: the plan holds ${s.with.length} picture(s); the call `
      + `carries ${(call.refs ?? []).length}`);
  }
  if (s.end && !s.with.length && !call.end) out.push(`${at}: the plan `
    + `ends on "${s.end}"; the call carries no end frame`);
  return out;
}

function extraFaults({ s, expected, prompt }) {
  const at = `shot ${s.id}`;
  const out = lookRefusal(prompt).map((x) => `${at}: ${x}`);
  const more = peopleIn(prompt) - peopleIn(expected);
  if (more > 0) out.push(`${at}: the prompt adds ${more} person word(s) `
    + 'the plan did not ask for (no extra people)');
  const added = addedWords(expected, prompt);
  const writing = added.filter((w) => WRITING.has(w));
  if (writing.length) out.push(`${at}: the prompt asks for words on `
    + `screen the plan did not (${writing.join(', ')})`);
  if (added.length && !out.length) out.push(`${at}: the prompt holds `
    + `words the plan did not ask for: ${added.join(', ')}`);
  return out;
}

/** The prompt of one shot as sent, checked against the plan. `planned`
 * is the writer's own shot (`film.shots[i]`), `s` the planned shot as
 * the film builds it, `call` what the shot is sent with. Returns
 * { shot, prompt, faults } (the entry kept on the film record). */
export function promptTrace({ s, film, planned, call, voiceText }) {
  const prompt = String(call.prompt);
  const expected = expectedPrompt({ s, film, planned });
  const faults = [...reachedFaults({ s, planned, prompt, call, voiceText }),
    ...(prompt === expected ? [] : extraFaults({ s, expected, prompt }))];
  return { shot: s.id, prompt, faults };
}
