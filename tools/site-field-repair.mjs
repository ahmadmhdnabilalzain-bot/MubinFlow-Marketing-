// A field repair of approved website words (LEDGER 4xx): only the faulty
// passage goes back to the copywriter seat, never the whole step. The
// new passage is checked, read by the Arabic editor's gate and filed on
// the order as `wording`, so the approved design stands.
//   node --import tsx tools/site-field-repair.mjs <order.json> <ask.json>
// ask.json: { "name", "why", "from": {"en","ar"}, "keep": false,
//   "facts": {}, "words": [min, max], "must": {"en":[],"ar":[]},
//   "never": [], "brand", "by", "said" }.
// `keep`: the new passage follows `from`. An agent named in `by` reads
// the new passage and confirms it before it is filed; a person who asks
// is the client's own talk.
import { homed } from './lib/talk-home.mjs';
import { rowClosed } from './lib/talk-row.mjs';
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileWording } from './client-wording.mjs';
import { liveGate } from './lib/arabic-headlines.mjs';
import { fileHeld, rowGone } from './lib/held-file.mjs';
import { seatRepaired } from './lib/site-seat.mjs';
import { onNewWork } from './lib/talk-ruling.mjs';
import { managerOf, readerOf, talksOf } from './lib/site-talk.mjs';
import { markOf } from './lib/really-changed.mjs';
import { settle, talkProblems, unsettled } from './lib/talks.mjs';
import { jobNumberOf } from './lib/website-order-port.mjs';
import { talksOn } from './lib/order-talks.mjs';

const RULES = 'You repair one passage of an approved UAE business '
  + 'website, in its calm plain voice. Use only the facts given: invent '
  + 'nothing. British English; Modern Standard Arabic addressed to the '
  + 'plural, meaning for meaning, names kept in Latin letters unless '
  + 'their Arabic spelling is given. No price, no compliance or '
  + 'certification claim, never CRM or ERP. A passage is one "## " '
  + 'heading line, an empty line and one paragraph. Answer one JSON '
  + 'object {"en","ar"}, nothing else.';

const SHAPE = /^## [^\n]+\n\n[^\n#]+$/;
const count = (t) => t.split('\n\n').slice(1).join(' ').split(/\s+/)
  .filter(Boolean).length;

/** [{ field, fault }] of an answer to `ask`. */
export function repairFaults(ask, a) {
  const [min, max] = ask.words ?? [20, 80];
  return ['en', 'ar'].flatMap((field) => {
    const t = String(a[field] ?? '').trim();
    const no = (fault) => [{ field, fault }];
    if (!SHAPE.test(t)) return no('give a "## " heading, an empty line '
      + 'and one paragraph');
    if (field === 'en' && (count(t) < min || count(t) > max)) {
      return no(`the paragraph has ${count(t)} words: ${min} to ${max}`);
    }
    if (field === 'ar' && !/[\u0600-\u06ff]/.test(t)) return no('not Arabic');
    const bad = (ask.never ?? []).filter((w) => new RegExp(
      `(?<![\\p{L}])${w}`, 'iu').test(t));
    const lost = (ask.must?.[field] ?? []).filter((w) => !t.includes(w));
    // the build's own rule: the brand stands only in a full product name
    const bare = ask.brand
      && new RegExp(`${ask.brand}(?! - )`).test(t);
    return [...(bare ? no(`write "${ask.brand} - <Product>" in full, or `
      + '"our products"') : []),
    ...bad.flatMap((w) => no(`must not say "${w}"`)),
      ...lost.flatMap((w) => no(`must say "${w}"`))];
  });
}

const taskOf = (ask) => `Passage "${ask.name}". ${ask.why}\n\n${ask.keep
  ? 'Write a new passage that follows this one' : 'Replace this passage'
}:\n${ask.from.en}\n\n${ask.from.ar}\n\nParagraph: ${
  (ask.words ?? [20, 80]).join(' to ')} words.`;

const ROSTER = new URL('../org/org.json', import.meta.url);
const isAgent = (id) => JSON.parse(fs.readFileSync(ROSTER, 'utf8'))
  .agents.some((a) => a.id === id);

const written = (ctx, ask, step, task) => seatRepaired(ctx, {
  role: 'copywriter', step, system: RULES, facts: ask.facts ?? {}, task },
(x) => repairFaults(ask, x));

const CHECK = 'You asked for a passage of an approved website to be '
  + 'repaired. Read what you asked and the new passage, both languages.';
const said = (a) => `${a.en}\n\n${a.ar}`;
const parted = (t) => {
  const [h, p, hAr, pAr] = t.split('\n\n');
  return { en: `${h}\n\n${p}`, ar: `${hAr}\n\n${pAr}` };
};

const WORDS = ' Add "words" to the object: one line in your own words, '
  + 'what you wrote or changed.';
const spoken = async (ctx, ask, step, task) => seatRepaired(ctx, {
  role: 'copywriter', step, system: `${RULES}${WORDS}`,
  facts: ask.facts ?? {}, task }, (x) => [...repairFaults(ask, x),
  ...String(x.words ?? '').trim() ? []
    : [{ field: 'words', fault: 'say what you did' }]]);

/** The findings a talk is on. */
const whysOf = (t) => t.work?.whys ?? [t.question];

/** The asker's word on each finding: settled only when each has a yes. */
async function eachSaid(ctx, facts, t, whys, passage) {
  const items = whys.map((asked, n) => ({ id: `${t.id}/${n + 1}`, asked,
    answer: passage }));
  const got = await seatRepaired(ctx, { role: t.asker, step: 'talk-field',
    facts, system: `${CHECK} Answer one JSON object {"verdicts":[{"id",`
      + '"settled":true|false,"words"}]}, one for each finding.',
    task: JSON.stringify(items) }, (a) => items.flatMap(({ id }) => {
    const v = a.verdicts?.find((x) => x?.id === id);
    return typeof v?.settled === 'boolean' && String(v.words ?? '').trim()
      ? [] : [{ field: 'verdicts', fault: `${id}: say settled, in words` }];
  }));
  const mine = items.map(({ id }) => got.verdicts.find((x) => x.id === id));
  return { settled: mine.every((v) => v.settled),
    words: mine.map((v) => v.words).join(' ') };
}

/** The talk of an agent that asked: the passage it confirms. The turns
 * hold the copywriter's own words; the passage travels as its work. */
async function confirmed(file, ask, ctx) {
  // the talks this step works on are those filed now, saved as it goes
  const kept = talksOn(file);
  ctx.order.talks = kept.talks;
  const { save } = kept;
  const facts = ask.facts ?? {};
  const talks = talksOf(ctx);
  const base = `website-copy:field:${ask.name}`;
  const stuck = (t) => {
    const [why] = talkProblems([t]);
    if (!why) return;
    fileHeld(file, { order: ctx.jobNumber, matter: t.id,
      seat: 'copywriter', why: `${t.id} is held: ${why}` });
    throw new Error(`nothing is filed: ${why}`);
  };
  // a talk is on one passage: a name alone is shared between pages
  const piece = markOf(ask.from.en);
  const all = () => talks.filter((t) => t.id === base
    || t.id.startsWith(`${base}#`));
  const mine = all().filter((t) => t.work?.piece === piece);
  // the same ask on a talk ruled and not acted on buys nothing
  const over = mine.findLast((t) => whysOf(t).includes(ask.why));
  if (over?.stands === false && !over.acted) stuck(over);
  // a later repair of one passage has its own talk, `<id>#2` onwards
  const last = mine.at(-1);
  // a finding joins the open talk on its passage: each is put to the
  // writer, and each needs its own yes
  const open = last && unsettled(last) ? last : undefined;
  const whys = [...new Set([...(open ? whysOf(open) : []), ask.why])];
  const put = whys.length > 1
    ? { ...ask, why: whys.map((w, n) => `(${n + 1}) ${w}`).join(' ') } : ask;
  if (open && !whysOf(open).includes(ask.why)) {
    talks[talks.indexOf(open)] = { ...open, question: put.why,
      work: { ...open.work, whys } };
    await save();
  }
  // on a ruled talk the writer works by the ruling, not ahead of it
  const first = open?.ruler
    ? { ...parted(open.work.passage), words: open.answer }
    : await spoken(ctx, put, `field-${ask.name}`, taskOf(put));
  const same = last?.work?.first === said(first);
  const fresh = all().length ? `${base}#${all().length + 1}` : base;
  const taken = last && (open
    || (same && last.question === ask.why.trim()));
  const id = taken ? last.id : fresh;
  let passage = same ? last.work.passage : said(first);
  const read = readerOf(ctx, facts, { system: CHECK, step: 'talk-field' },
    () => all().filter((t) => t.state === 'answered'
      && t.work?.piece === piece));
  const rewrite = async (open, now) => {
    const next = await spoken(ctx, put, `talk-field-${ask.name}`,
      `${taskOf(put)}\nStill open: ${open}\nTurn ${now.turns.length}`);
    passage = said(next);
    return next.words;
  };
  const talk = await settle(talks, { id, channel: 'site-return', opener: ask.by,
    answerer: 'copywriter', about: put.why, answer: first.words,
    read: (t, answer) => (whys.length > 1
      ? eachSaid(ctx, facts, t, whys, passage)
      : read(t, `${answer}\n\n${passage}`)),
    again: rewrite,
    // on a ruling only a changed passage is new work, not new words
    act: onNewWork(() => passage, rewrite),
    work: () => ({ piece, first: said(first), passage,
      ...(whys.length > 1 ? { whys } : {}) }),
    ...managerOf(ctx, facts), save }).catch((e) => {
    // the talk's row is on the order in memory, and no one else writes it
    for (const r of ctx.order.approvals ?? []) {
      if (r.talk) fileHeld(file, r);
    }
    throw e;
  });
  stuck(talk);
  rowGone(file, talk.id);
  // a stopped run left the talk's own row on the order: it leaves with it
  rowClosed(homed(talk, file, ctx.jobNumber));
  return parted(passage);
}

/** { ok, faults, to }: asks the seat, then files through the gate. */
export async function repairField(file, ask, { ctx, gate }) {
  const a = ask.by !== 'copywriter' && isAgent(ask.by)
    ? await confirmed(file, ask, ctx)
    : await written(ctx, ask, `field-${ask.name}`, taskOf(ask));
  const to = Object.fromEntries(['en', 'ar'].map((l) => [l, ask.keep
    ? `${ask.from[l]}\n\n${a[l].trim()}` : a[l].trim()]));
  const filed = await fileWording(file, { from: ask.from, to,
    by: ask.by, said: ask.said }, gate);
  return { ...filed, to };
}

async function main([orderFile, askFile]) {
  if (!askFile) throw new Error('usage: site-field-repair.mjs '
    + '<order.json> <ask.json>');
  const file = path.resolve(orderFile);
  const dir = path.dirname(file);
  const jobNumber = jobNumberOf(file, path.basename(dir));
  const jobsRoot = path.resolve(dir, '..');
  const ctx = { order: JSON.parse(fs.readFileSync(file, 'utf8')),
    jobNumber, jobsRoot, cacheDir: path.join(dir, 'docs', 'site-cache') };
  const gate = liveGate({ root: path.resolve(import.meta.dirname, '..'),
    jobNumber, jobsRoot });
  // every seat of a website order is asked under its order file, the
  // Arabic gate's too, which runs in a process of its own
  process.env.MF_ORDER_FILE = file;
  const r = await repairField(file, JSON.parse(
    fs.readFileSync(askFile, 'utf8')), { ctx, gate });
  for (const f of r.faults) console.log(`REFUSED ${f}`);
  console.log(r.ok ? `FILED\n${r.to.en}\n\n${r.to.ar}` : JSON.stringify(r.to));
  if (!r.ok) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(process.argv.slice(2));
}
