// The real watch of our own finished film against the bar: the video
// viewer writes what it sees under each line of the bar, judging nothing,
// and the judge seat weighs those words against the line.
import { printOf } from './ask-print.mjs';
import { judged } from './people-shoot.mjs';
import { watchPeople } from './motion-people.mjs';
import { askedWhole } from './strict-answer.mjs';
import { withUsage } from './usage.mjs';

export const viewerPrompt = (aspects) => 'You watch a finished short film '
  + 'for a colleague who cannot watch it. Judge nothing. Under each of these '
  + `headings write exactly what you see and hear: ${aspects.map((a) => a.id)
    .join(', ')}. Cover every shot. Answer with JSON only: {"seen":{"<id>":`
  + '"..."}}.';

const TASK = (aspects, seen) => 'You did not see the film. A viewer who did '
  + 'wrote down what it shows; it judged nothing. Weigh those words against '
  + 'each line of the bar. Answer one JSON object only: {"aspects":{"<id>":'
  + '{"pass":true|false,"seen":"the words that decide it"}}}.\n\nTHE BAR:\n'
  + aspects.map((a) => `- ${a.id}: ${a.bar}`).join('\n')
  + `\n\nWHAT WAS SEEN:\n${JSON.stringify(seen)}`;

/** The port: `compareBar(file, aspects)`. `watch(file, prompt)` is the
 * viewer; `ask` the judge seat, on `model`. */
export const compareBarDoor = ({ watch, ask, model }) => {
  const compare = async (file, aspects) => {
  const got = await judged((f) => watch(f, viewerPrompt(aspects)), file);
  if (!got?.seen || aspects.some((a) => !String(got.seen[a.id] ?? '')
    .trim())) throw new Error('the viewer did not write of every line of '
    + 'the bar');
  // the object said alone, else asked again: a form quoted by a seat that
  // saw nothing is no verdict
  return (await askedWhole((why) => ask({ channel: 'film-bar',
    step: 'judge', model, task: `${TASK(aspects, got.seen)}${why}`,
    files: [] }), (o) => (o.aspects ? o : undefined))).got;
};
  // everything the two seats are given besides the film itself
  compare.print = (aspects) => printOf(viewerPrompt(aspects),
    TASK(aspects, null), model);
  return compare;
};

/** The port `barSay(role, step, task)`: a seat of the judge's talk, the
 * manager's ruling among them, each asked under its own role. */
export const barSayDoor = ({ job, root, model, ask }) => async (role, step,
  task) => withUsage({ job, step: `social-film-talk-${step}`, role,
  service: 'social-content', root }, async () => {
  const own = ask ?? (await import('./claude-ask.mjs')).claudeAsk;
  const { loopConfig, loopModels } = await import('./gen-loop-config.mjs');
  return (await own({ channel: 'film-bar', step: 'review', system: '', task,
    files: [], model: model ?? loopModels(loopConfig()).review })).text;
});
