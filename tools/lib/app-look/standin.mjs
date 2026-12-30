// Scripted seats for the dry run: the same door, usage meter and guide
// receipts as a real call, with a written answer in place of the model.
// Nothing is sent and nothing is paid.
import { withKnowledge } from '../model-door.mjs';
import { claudeUnits } from '../prompt-cache.mjs';
import { gatedCommand } from '../usage.mjs';

export function scriptedAsk(answer) {
  return ({ model, system = '', task, step }) => gatedCommand({
    provider: 'anthropic', model, query: task,
    actionText: `${system}\n${task}`,
    stepKind: step === 'review' ? 'review' : 'make', askStep: step,
    estimateUsd: 0 }, async (k) => {
    // what a seat would have been sent: the door's rules and passages
<<<<<<< HEAD
    const sent = `${withKnowledge(system, k)}\n${withPassages(task, k)}`;
    return { text: `${answer({ task, step, sent })}${barSaid(sent)}`,
      costUsd: 0, model,
||||||| merged common ancestors
    const sent = `${withKnowledge(system, k)}\n${withPassages(task, k)}`;
    return { text: answer({ task, step, sent }), costUsd: 0, model,
=======
    const sent = `${withKnowledge(system, k)}\n${task}`;
    return { text: answer({ task, step, sent }), costUsd: 0, model,
>>>>>>> origin/claude/w-fourth-join
      units: claudeUnits({ input_tokens: 0, output_tokens: 0 }) };
  });
}

/** Where the door sent the sector bar, one line a point, as a seat says it:
 * a judge's is a yes with what was seen. '' where none was sent. */
function barSaid(sent) {
  const at = sent.indexOf('### The points, by number');
  if (at < 0) return '';
  const lead = sent.includes('You judge:') ? 'yes - ' : '';
  const ids = [...sent.slice(at).matchAll(/^- ([a-z0-9-]+-\d+):/gm)]
    .map((m) => m[1]);
  return `\n<bar>\n${ids.map((id) => `${id}: ${lead}as the stand-in `
    + 'draws it').join('\n')}\n</bar>`;
}

const tokens = (bg, ink, mark) => `--bg:${bg};--ink:${ink};--mark:${mark}`;

/** A plain moving page: enough to pass the free checks. */
export function standinPage(name, hue) {
  return `<!doctype html><html lang="en" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${name}</title><style>
:root{${tokens('#f4f6f8', '#10151c', hue)}}
:root[data-theme="dark"]{${tokens('#10151c', '#f4f6f8', hue)}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px system-ui}
main{padding:16px;overflow:hidden}
.ring{width:160px;height:160px;margin:24px auto;border-radius:50%;
border:10px solid var(--mark);animation:turn 8s linear infinite}
@keyframes turn{to{transform:rotate3d(1,1,0,360deg)}}
@media (prefers-reduced-motion: reduce){.ring{animation:none}}
button{min-height:48px;width:100%;border-radius:24px;border:0;
background:var(--ink);color:var(--bg);font:inherit}
</style></head><body><main><h1>${name}</h1><div class="ring"></div>
<p>Scripted stand-in: no model made this page.</p>
<button type="button">See progress</button></main></body></html>`;
}

const HUES = { a: '#0f6e62', b: '#8a5a00', c: '#3b4cca' };

/** A small true stylesheet: a token, a card's depth, a focus ring. */
export function standinCss(part) {
  if (part !== 'system') return `/* stand-in: ${part} */
.app-scope main { overflow-x: clip }`;
  return `/* stand-in design system */
:root { --app-r-card: 20px; }
:focus-visible { outline: 3px solid var(--app-focus); outline-offset: 2px; }
.app-scope :is(button, select, summary) { min-height: 44px; }
.app-scope button:hover { filter: brightness(1.08); }
.app-scope main { animation: look-in 420ms ease-out both; }
@keyframes look-in { from { opacity: 0.6; transform: translateY(6px) } }
@media (prefers-reduced-motion: reduce) {
  .app-scope main { animation: none; }
}`;
}

/** The stand-in answer of each step. */
export function standinAnswer({ task, step }) {
  const made = /Your direction:\n(\{.*\})/.exec(task)?.[1];
  if (made) {
    const d = JSON.parse(made);
    return standinPage(d.name, HUES[d.id]);
  }
  if (task.includes('THREE directions')) {
    return JSON.stringify({ directions: ['a', 'b', 'c'].map((id) => ({ id,
      name: `Stand-in ${id.toUpperCase()}`,
      idea: 'A scripted direction that proves the order runs.' })) });
  }
  if (task.includes('Write the DESIGN SYSTEM')) return standinCss('system');
  const group = /screens only: ([\w-]+)/.exec(task)?.[1];
  if (group) return standinCss(group);
  if (step === 'review') {
    // every part put is passed by name
    const ids = /\{"faults": \{(.*?)\}/.exec(task)?.[1].match(/"[\w-]+"/g);
    const faults = Object.fromEntries((ids ?? []).map((id) =>
      [JSON.parse(id), []]));
    return JSON.stringify(task.includes('"shows"') ? { faults, shows: {} }
      : { faults });
  }
  throw new Error(`no stand-in answer for ${step}`);
}
