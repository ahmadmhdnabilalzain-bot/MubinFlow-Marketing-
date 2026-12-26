// The arabic-pass channel on the brief: the brief's own producer reads
// the Arabic draft against their English and confirms it, or names the
// lines the Arabic seat must say again. No draft is filed before that.
import fs from 'node:fs';
import { CONFIRM, verdictFaults } from './arabic-verdict.mjs';
import { jsonOf } from './gen-loop-record.mjs';
import { onNewWork, Refused } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { RULE_ASK, settle, talkProblems } from './talks.mjs';
import { talkSystem } from './talk-system.mjs';

const ORG = new URL('../../org/artifacts.json', import.meta.url);
/** Who writes the brief, as the org data has it. */
export const briefWriter = () => JSON.parse(fs.readFileSync(ORG, 'utf8'))
  .artifacts.find((a) => a.id === 'client-brief').producer;

const PREFIX = 'arabic-pass:brief:';

/** Why the brief's Arabic talk still holds; [] when it does not. */
export const briefTalkProblems = (order) => talkProblems((order.talks ?? [])
  .filter((t) => t.id.startsWith(PREFIX)));

async function reading(run) {
  const { lines, ar, kept, ask } = run;
  const open = new Set(kept.open.map((o) => o.id));
  const sent = lines.map((en, i) => ({ id: `line-${i + 1}`, en, ar: ar[i] }))
    .filter((l) => !open.size || open.has(l.id));
  const r = await ask({ channel: 'arabic-pass',
    seat: briefWriter(), system: CONFIRM,
    task: JSON.stringify(sent) });
  const a = jsonOf(r.text, 'the brief writer\'s reading');
  const bad = verdictFaults(a, sent.map((l) => l.id));
  if (bad.length > 0) throw new Refused(`brief-arabic: the writer's reading `
    + `is no verdict: ${bad.map((b) => `${b.field} ${b.fault}`).join('; ')}`);
  kept.open = a.open ?? [];
  return { settled: a.settled, words: a.words };
}

/** The Arabic seat says the open lines again. */
async function mend(run, ruling = '') {
  const open = run.kept.open.map((o) => Number(o.id.split('-')[1]) - 1);
  // a ruling on the whole draft names no line: all are said again
  const at = open.length ? open : run.lines.map((_, i) => i);
  const why = run.kept.open.map((o) => o.why).join(' ');
  const got = await run.translate(at.map((i) => run.lines[i]),
    `These lines were not said as meant: ${why} ${ruling}`.trim());
  if (got.problems) throw new Refused(`brief-arabic: ${got.problems}`);
  at.forEach((i, n) => { run.ar[i] = got.ar[n]; });
  return JSON.stringify(got.ar);
}

const said = async (run, seat, move, task) => {
  const r = await run.ask({ channel: 'arabic-pass', seat,
    system: talkSystem(seat, move), task });
  return r.text;
};

/** `ar`, mended in place until the writer confirms it. `kept`: { talks,
 * open }, saved by `save` after every move. */
export async function confirmBrief({ id, lines, ar, kept, ask, translate,
  save, seat }) {
  const run = { lines, ar, kept, ask, translate };
  const t = await settle(kept.talks, {
    id: `${PREFIX}${id}`, channel: 'arabic-pass', opener: briefWriter(),
    answerer: seat, about: 'the Arabic of the brief says what was meant',
    event: 'opener',
    answer: JSON.stringify(ar), save, material: () => JSON.stringify(ar),
    read: () => reading(run),
    again: () => mend(run),
    rule: async (t) => {
      return said(run, t.ruler, 'rule', `${JSON.stringify(
        { turns: t.turns, open: kept.open })}\n${RULE_ASK}`);
    },
    act: checked(onNewWork(() => run.ar, async (order) => {
      await mend(run, `The ruling, which you follow: ${order}\nThe refused `
        + `text: ${JSON.stringify(run.ar)}`);
    }), (t) => askerCheck(t, (task) => said(run, briefWriter(), 'confirm',
      task), { lines, ar: run.ar }, save)),
    have: (who, t) => said(run, who, 'have',
      `--- the ruling ---\n${t.answer}`),
  });
  const open = talkProblems([t]);
  if (open.length) throw new Refused(`brief-arabic: ${open.join('; ')}`);
  return ar;
}
