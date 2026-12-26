// The arabic-pass channel on the brief: the brief's own producer reads
// the Arabic draft against their English and confirms it, or names the
// lines the Arabic seat must say again. No draft is filed before that.
// The askings, the clock, the manager and the tries are the shared road's
// (talks.mjs, talk-ruling, talk-unfinished); this file says what each
// seat is asked and keeps the print of what was refused and confirmed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { CONFIRM, verdictFaults } from './arabic-verdict.mjs';
import { changeRows } from './held-rows.mjs';
import { readSaid } from './strict-answer.mjs';
import { askerCheck, checked, receipt } from './talk-seat.mjs';
import { silent } from './talk-ruling.mjs';
import { talkSystem } from './talk-system.mjs';
import { noteTalk, unfinished } from './talk-unfinished.mjs';
import { LATER, RULE_ASK, settle, talkProblems, unsettled }
  from './talks.mjs';

const ORG = new URL('../../org/artifacts.json', import.meta.url);
/** Who writes the brief, as the org data has it. */
export const briefWriter = () => JSON.parse(fs.readFileSync(ORG, 'utf8'))
  .artifacts.find((a) => a.id === 'client-brief').producer;

const CHANNEL = 'arabic-pass';
const PREFIX = `${CHANNEL}:brief:`;
const NEW_WORK = 'New work came on the ruling.';

/** Why the brief's Arabic talk still holds; [] when it does not. */
export const briefTalkProblems = (order) => talkProblems((order.talks ?? [])
  .filter((t) => t.id.startsWith(PREFIX)));

/** The print of one Arabic text: a yes or a no is for this text alone. */
export const printOf = (ar) => crypto.createHash('sha256')
  .update(ar.join('\n').normalize('NFC')).digest('hex').slice(0, 16);

/** A seat's text; one that breaks is no answer, so it is asked again. */
const textOf = (run, q) => run.ask({ channel: CHANNEL, ...q })
  .then((r) => String(r?.text ?? ''), () => '');

const said = (run, seat, move, task) => textOf(run,
  { seat, system: talkSystem(seat, move), task });

/** The writer's reading of the draft, strictly read; else undefined. */
const readingOf = (ids) => (text) => {
  const got = readSaid(text, { key: 'settled', also: ['open'] });
  if (got.kind === 'unreadable' || verdictFaults(got.value, ids).length) {
    return undefined;
  }
  return { settled: got.value.settled, words: got.words,
    open: got.value.open ?? [] };
};

async function reading(run, t) {
  const { lines, ar, kept } = run;
  const open = new Set(kept.open.map((o) => o.id));
  const sent = lines.map((en, i) => ({ id: `line-${i + 1}`, en, ar: ar[i] }))
    .filter((l) => !open.size || open.has(l.id));
  const v = await receipt(t, () => textOf(run, { seat: briefWriter(),
    system: CONFIRM, task: JSON.stringify(sent) }), run.save,
  briefWriter(), readingOf(sent.map((l) => l.id)));
  if (v === LATER) return LATER;
  kept.open = v.open;
  if (!v.settled) kept.made = undefined;
  return { settled: v.settled, words: v.words };
}

/** The Arabic seat says the open lines again. */
async function mend(run, ruling = '') {
  const open = run.kept.open.map((o) => Number(o.id.split('-')[1]) - 1);
  // a ruling on the whole draft names no line: all are said again
  const at = open.length ? open : run.lines.map((_, i) => i);
  const why = run.kept.open.map((o) => o.why).join(' ');
  const got = await run.translate(at.map((i) => run.lines[i]),
    `These lines were not said as meant: ${why} ${ruling}`.trim());
  if (got.problems) throw new Error(`brief-arabic: ${got.problems}`);
  at.forEach((i, n) => { run.ar[i] = got.ar[n]; });
}

/** The draft after `ruling`: why the Arabic seat gave none, else
 * undefined. Work already made and not yet judged (a run that died after
 * saving it) is not bought again. A failed save is not the seat's. */
async function remake(run, ruling) {
  const { kept, ar } = run;
  if (kept.made === printOf(ar)) return undefined;
  try { await mend(run, ruling); } catch (e) { return e.message; }
  kept.made = printOf(ar);
  await run.save();
  return undefined;
}

/** The maker's answer in a round, or LATER where it gave none. */
const answered = (run, t) => receipt(t, async () => (await remake(run)
  ? '' : JSON.stringify(run.ar)), run.save, run.seat, (x) => x || undefined);

/** The maker's work on the ruling, with the ruling and the refused text
 * whole; a text once refused is no new work. */
const ruledWork = (run) => Object.assign(async (order) => {
  const { kept, ar } = run;
  if (kept.made !== printOf(ar)) {
    if (!kept.refused.includes(printOf(ar))) kept.refused.push(printOf(ar));
    await run.save();
    const why = await remake(run, `The ruling, which you follow: ${order}\n`
      + `The refused text: ${JSON.stringify(ar)}`);
    if (why) return { nothing: true, why };
  }
  if (kept.refused.includes(printOf(ar))) {
    kept.made = undefined;
    return { nothing: true };
  }
  return { event: NEW_WORK };
}, { counted: true });

/** The writer checks the ruled work; a no refuses that text for good. */
const writerChecks = (run) => async (t) => {
  const { kept, ar, lines } = run;
  const yes = await askerCheck(t, async (task) => {
    const text = await said(run, briefWriter(), 'confirm', task);
    return readSaid(text).kind === 'unreadable' ? '' : text;
  }, { lines, ar }, run.save);
  if (!yes && !t.turns.at(-1).silent) {
    kept.refused.push(printOf(ar));
    kept.made = undefined;
  }
  return yes;
};

const spec = (run, id) => ({
  id: `${PREFIX}${id}`, channel: CHANNEL, opener: briefWriter(),
  answerer: run.seat, about: 'the Arabic of the brief says what was meant',
  event: 'opener', answer: JSON.stringify(run.ar), save: run.save,
  material: () => JSON.stringify(run.ar),
  read: (t) => reading(run, t),
  again: (_, t) => answered(run, t),
  rule: (t) => said(run, t.ruler, 'rule', `${JSON.stringify(
    { turns: t.turns, open: run.kept.open })}\n${RULE_ASK}`),
  act: checked(ruledWork(run), writerChecks(run)),
  have: (who, t) => said(run, who, 'have', `--- the ruling ---\n${t.answer}`),
});

/** The one held row of this matter, filed or taken away as the talk is. */
async function rowFor(run, t, rows) {
  if (!talkProblems([t]).length) {
    if (rows?.file) {
      await unfinished({ talks: run.kept.talks, order: rows.order,
        matter: t.id.slice(PREFIX.length).split('#')[0], channel: CHANNEL,
        file: rows.file });
    }
    return;
  }
  if (!rows?.file) return;
  noteTalk(t, rows, t.id);
  if (silent(t)) {
    changeRows(rows.file, rows.order, t.id, (r) => ({ ...r, clock: true }));
  }
}

/** `ar`, mended in place until the writer confirms it. `kept`: { talks,
 * open, refused, made, yes }, saved by `save` after every move. `rows`:
 * { file, order }, where a hold files its row. */
export async function confirmBrief({ id, lines, ar, kept, ask, translate,
  save, seat, rows }) {
  kept.refused ??= [];
  const mine = () => kept.talks.findLast((t) => t.id === `${PREFIX}${id}`
    || t.id.startsWith(`${PREFIX}${id}#`));
  const run = { lines, ar, kept, ask, translate, seat };
  // the yes is filed with the turn that confirms, on the text confirmed
  run.save = async () => {
    const last = mine();
    if (last && !unsettled(last)) kept.yes = printOf(ar);
    await save?.();
  };
  let t = mine();
  if (!(t && !unsettled(t) && kept.yes === printOf(ar))) {
    try {
      t = await settle(kept.talks, spec(run, id));
    } catch (e) {
      if (mine() && talkProblems([mine()]).length) {
        await rowFor(run, mine(), rows);
      }
      throw e;
    }
  }
  await rowFor(run, t, rows);
  const open = talkProblems([t]);
  if (open.length) throw new Error(`brief-arabic: ${open.join('; ')}`);
  return ar;
}
