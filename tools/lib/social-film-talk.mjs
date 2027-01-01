// The film script's talk (channel film-seats): the creative director
// reads as the buyer and the copywriter mends; a ruling is carried out
// by a new script the director takes.
import { loopConfig, loopModels } from './gen-loop-config.mjs';
import { buyerFaults } from './social-buyer.mjs';
import { bare, filmOrder, read, readScript, rulesOf, scriptChecks }
  from './social-film-script.mjs';
import { onNewWork, Refused } from './talk-ruling.mjs';
import { dataOf, FORM } from './talk-say.mjs';
import { askerCheck, checked, bossTalk, nextTalkId, verdictOf }
  from './talk-seat.mjs';
import { atHome } from './talk-home.mjs';
import { ruledText } from './talk-state.mjs';
import { settle, talkProblems } from './talks.mjs';

const WRITER = 'copywriter';
const DIRECTOR = 'creative-director';

const seatSay = (ask, door) => (role, step, task) => door(
  `social-script-${step}`, role, async () => (await ask({ channel: 'film-seats',
    step: 'review', model: loopModels(loopConfig()).draft, system: '',
    files: [], task })).text);

const HEARD = 'Your mend could not be taken: ';
const ANSWER = 'Answer the director in a line or two, in your own words: '
  + 'what you do now.';

/** The writer's mend on `asks`, taken only where it keeps the rules;
 * [] when taken, else what it broke. */
async function mendOnce({ ask, write, brief, got, door, hold }, asks, ruled) {
  const f = filmOrder(brief);
  const task = `${rulesOf(f)}\n\n${got.base}\n\nThe buyer read this `
    + `script: ${JSON.stringify(got.script)}\nMend exactly this and keep `
    + `the rest: ${asks}${faultsOf(got).map((x) => `\n- ${x}`)
      .join('')}`;
  const sent = await write(task);
  // nothing arrived: no try, asked again on the clock
  if (ruled && !sent) throw new Error('the writer sent nothing');
  let script;
  try {
    script = read(sent);
  } catch (e) {
    // it arrived and is no rewrite: an answer
    throw ruled ? new Refused(`film-script ruling not carried out: ${
      e.message}`) : e;
  }
  const why = scriptChecks(script, f);
  if (why.length) return why;
  // read before it is taken: a reading that fails changes nothing
  const reading = await readScript({ ask, brief, script, door, hold });
  delete got.mendRefused;
  got.first ??= got.script;
  got.firstReading ??= got.reading;
  got.script = script;
  got.reading = reading;
  return [];
}

// one mend on what the director still asks; a mend that breaks a rule is
// an event, which the writer hears and answers
async function mended(a, say, asks) {
  const why = await mendOnce(a, asks);
  // a mended script is work handed over, not words of the writer's
  if (!why.length) {
    return { event: `Mended script: ${JSON.stringify(a.got.script)}` };
  }
  a.got.mendRefused = why;
  const event = `The mend broke ${why.join('; ')}`;
  return { event, words: await say(WRITER, 'answer',
    `${HEARD}${event}\nThe director asked: ${asks}\n${ANSWER}`) };
}

/** The writer's one try at what was ruled: a rewrite that keeps the rules
 * is set aside until the director, who asked, has read it. */
async function ruledOn(a, ruling) {
  const { got } = a;
  const { script, reading, mendRefused: turned } = got;
  const why = await mendOnce(a, 'the manager ruled, and the ruling is '
    + `final: ${ruling}${turned ? `\nTurned away: ${turned.join('; ')}.`
      : ''}`, true);
  if (why.length) {
    got.mendRefused = why;
    // it arrived and fails our check: an answer, so one try
    throw new Refused(`film-script ruling not carried out: the mend broke ${
      why.join('; ')}: the script is held`);
  }
  if (got.script === script) return;
  got.rewrite = { script: got.script, reading: got.reading };
  Object.assign(got, { script, reading });
}

/** A rewrite made on the ruling and not yet read, as by a run that
 * stopped, is what the director reads next: never bought again. */
function ruledAct(run) {
  const { got } = run;
  const unread = (t) => got.rewrite?.on === ruledText(t);
  // the script ruled on before, the one in hand after
  let made = false;
  const work = () => {
    if (!made) return got.script;
    made = false;
    return inHand(got);
  };
  const act = onNewWork(work, async (order, t) => {
    if (!unread(t)) await ruledOn(run, order);
    made = true;
  }, { free: true });
  const takes = directorTakes(run, run.say);
  // only new work gets here: filed as unread before anyone is asked
  const reads = (t) => {
    if (got.rewrite) got.rewrite.on = ruledText(t);
    return takes(t);
  };
  // read even where the run that made it used the last try
  return Object.assign(checked(act, reads), { unread });
}

/** The director reads the rewrite: taken on a yes, dropped on a no, kept
 * to be asked about again where nothing was said. */
const directorTakes = (a, say) => async (talk) => {
  const { got } = a;
  const had = talk.turns.length;
  const yes = await askerCheck(talk, (task) => say(DIRECTOR, 'confirm',
    task), { script: got.rewrite.script }, a.save);
  if (yes) Object.assign(got, got.rewrite);
  if (yes || !talk.turns.slice(had).some((x) => x.silent)) {
    delete got.rewrite;
  }
  return yes;
};

/** The script in hand for the ruling: the unread rewrite, if one waits. */
const inHand = (got) => got.rewrite?.script ?? got.script;

const faultsOf = (got) => (got.reading ? buyerFaults(got.reading) : []);

/** The director's reading, always the director's own call. The buyer's
 * faults are shown, and a script with one is not taken whatever it says. */
async function directorReads(got, say) {
  const faults = faultsOf(got);
  const v = verdictOf(await say(DIRECTOR, 'confirm', `${FORM.confirm}\n`
    + dataOf({ script: got.script, ...(got.reading
      && { buyer: got.reading, faults }) })));
  return { settled: v.settled && !faults.length, words: v.words };
}

/** Why the script's talk still holds the frames and the page. */
export const scriptHolds = (got) => [
  ...(got?.unread ? ['the script as it stands has not been talked over'] : []),
  ...talkProblems(got?.talks)];

/** The creative director reads as the buyer and the copywriter mends,
 * until the director says it is settled (the film-seats talk). Kept in
 * `got.talks`; `save()` files `got` after each move. */
export async function settleScript(a) {
  const { got, door = bare, save, file } = a;
  got.talks ??= [];
  // `file`: the script's own, beside which a held talk files its row
  if (file) atHome(got.talks, { file });
  const say = seatSay(a.ask, door);
  const boss = bossTalk(say);
  const run = { ...a, door };
  const t = await settle(got.talks, { id: nextTalkId(got.talks,
    'film-script'), channel: 'film-seats', opener: DIRECTOR,
  answerer: WRITER, about: 'Read the script as its buyer',
  event: 'answerer', answer: JSON.stringify(got.script), save,
  material: () => JSON.stringify(inHand(got)),
  read: () => directorReads(got, say),
  again: (asks) => mended(run, say, asks),
  // a ruling is met by a new script that keeps the rules, or not at all
  act: ruledAct({ ...run, say }),
  ...boss });
  if (t.state === 'confirmed' && got.unread) {
    delete got.unread;
    await save?.();
  }
  return got;
}
