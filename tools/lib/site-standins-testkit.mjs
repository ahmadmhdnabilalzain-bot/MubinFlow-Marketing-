// Free stand-ins for the proof run: the copy seat, the Arabic gate, and
// the reviewer and signer sessions, which act through the real tool host.
// Arabic is one plain plural line: filler for the shape, not copy.
const json = (v) => JSON.stringify(v);
const AR = 'نرحب بكم في موقعنا.';

const SAMPLE = 'This is stand-in text that only shows the shape of the '
  + 'page, so the page builder has real headings and paragraphs to place. '
  + 'The copy seat writes the true words from the signed brief and the '
  + 'picked concept when the order is paid and the run is live.';
const AR_BLOCK = Array(12).fill('نرحب بكم في صفحتنا.').join(' ');

/** A page text in the shape the writer is told to keep. */
import { ARABIC_SETTLED } from './site-testkit.mjs';
import { partSaid } from './site-standins-parts.mjs';
import { repaired, shortened } from './site-standins-repair.mjs';
import { richBlocks, richCopy, varied } from './site-standins-rich.mjs';

export const pageText = (h1, first, block, part) => {
  const [lead, one, two] = Array.isArray(block) ? block
    : [block, block, block];
  return `# ${h1}\n\n${first ? `${first} ` : ''}${lead}\n\n## ${part} one`
    + `\n\n${one}\n\n## ${part} two\n\n${two}`;
};

export function standInSeat(log, dieAt = null) {
  return async ({ step, task, facts: sheet }) => {
    const facts = /-ar(-|$)/.test(step) ? null : sheet;
    if (step === dieAt) throw new Error(`the process died at ${step}`);
    log.push(step);
    if (step === 'headline-ar') return json({ arabic: AR });
    // the producer's own sentence on each document it built from
    // a doubt's talk: the maker answers, the producer takes the answer
    if (step === 'used-answer') {
      return json({ wrong: false, words: 'The page states it at the top.' });
    }
    if (step === 'used-read') {
      return json({ settled: true, words: 'I now build on the answer.' });
    }
    if (step.startsWith('used-')) {
      return json(Object.fromEntries([...task.matchAll(/^## (\S+@\d+)$/gm)]
        .map(([, at]) => [at, process.env.MF_STANDIN_WRONG === at
          ? { words: `${at} names no menu we can find.`, wrong: true }
          : { words: `I built on what ${at} states.`, wrong: false }])
        .concat([['own', { wrong: false }]])));
    }
    if (step === 'arabic-talk-confirm') return ARABIC_SETTLED;
    if (step.startsWith('answers-')) return json(answersTo(task));
    if (step.startsWith('restate-')) return json({ text: restated(task) });
    if (step.startsWith('legal-fix-')) return json(cutSaid(task));
    if (step.startsWith('legal-language-')) return json({ changes: [] });
    if (/^(first-screen|contact-form)(-first)?-ar$/.test(step)) {
      return json(screenAr(task));
    }
    if (step.startsWith('turns-')) return json(turnsSaid(step, task));
    if (/^(faq|home)-/.test(step)) return json(partSaid(step, task));
    if (step.startsWith('route-')) return json(routesFor(task));
    if (step.startsWith('gloss')) return json(glossSaid(task));
    if (step.startsWith('revise-')) return json(revisedSaid(task));
    const page = task.match(/^Page "([^"]+)"/)[1];
    if (facts) {
      const home = page === 'Home';
      const heading = home ? facts.concept.headline.en : page;
      const foot = home ? facts.footer?.lines ?? [] : [];
      const [one, two, three] = buttonsOf(task);
      const said = richCopy() ? richBlocks(page, 'en') : SAMPLE;
      return json({ heading, english: pageText(heading, '', said,
        'Section').replace('## Section one', `## ${task.match(
        /Hold a "## ([^"]+)"/)?.[1] ?? 'Section one'}`).replace(
        /(## Vision\n\n)/, '$1We aim higher. ')
        .replace('## ', `${filedIn(task)}## `)
        + (foot.length ? `\n\n---\n${foot.join('\n')}` : ''),
        ctaLabel: one ?? 'Send the form', ctaLabel2: two,
        ctaLabel3: three, titleEn: page,
        descriptionEn: `The ${page} page.` });
    }
    const ar = AR;
    const h1 = task.match(/picked Arabic headline "([^"]+)"/)?.[1]
      ?.replace('تؤديه', 'تؤدونه').replace('شاهد ', 'شاهدوا ')
      ?? (page === 'Home' ? ar : AR.split('،')[0]);
    // a page written in Arabic first is sent no English
    const under = task.includes('[ENGLISH]\n') ? JSON.parse(task
      .split('[ENGLISH]\n')[1].split('\n[END ENGLISH]')[0])
      .english.split('\n---\n')[1]
      : facts === null && /End with "---"/.test(task)
        ? (sheet.footer?.lines ?? []).join('\n') : '';
    const foot = under ? `\n\n---\n${under}` : '';
    const rich = richCopy() ? richBlocks(page, 'ar') : null;
    let arabic = pageText(h1, '', rich ?? AR_BLOCK, 'القسم') + foot;
    if (task.includes('## الرؤية')) arabic = arabic.replace('## القسم one',
      '## الرؤية');
    return json({ arabic,
      gloss: 'A fixture line standing in.',
      ctaLabelAr: ar, ctaLabel2Ar: ar, ctaLabel3Ar: ar,
      titleAr: (rich?.[1] ?? ar).slice(0, 60),
      descriptionAr: (rich?.[2] ?? ar).slice(0, 150) });
  };
}

/** The filed line a product page is told to carry. */
const filedIn = (task) => {
  const said = /word for word: "([^"]+)"/.exec(task)?.[1];
  return said ? `${said}\n\n` : '';
};

const buttonsOf = (task) => [...task.matchAll(
  /(?:is the button|, the button) "([^"]+)"/g)].map((m) => m[1]);

/** A paid writer states what changed; the stand-in only says it would. */
const answersTo = (task) => ({ answers: [...task.split('[NEW DOCUMENT]')[0]
  .matchAll(/^([\w-]+): /gm)].map((m) => ({ point: m[1], done:
  'Stand-in answer: rebuilt from the signed documents.' })) });

/** Whole clauses of the given text up to the limit, closed by a stop. */
function restated(task) {
  const [, max, text] = task.match(/At most (\d+) characters\.\n([\s\S]*)/);
  let out = '';
  for (const p of text.trim().split(/(?<=[.;,:]) /)) {
    if (`${out} ${p}`.trim().length < Number(max)) out = `${out} ${p}`.trim();
  }
  return out.replace(/[.;,:]?$/, '.');
}

/** Filler Arabic for each first-screen line, product names kept. */
const screenAr = (task) => ({ lines: JSON.parse(task.slice(
  task.lastIndexOf('[{'))).map(({ id, en: said, what = '', names = [] }) => {
  const en = said ?? [what, ...names].join(' | ');
  return { id, ar: [richCopy() ? varied('ar', id) : AR.split('،')[0],
  ...(/UAE/.test(en) ? ['الإمارات'] : []),
  ...(en.match(/\b[A-Z]\w+ - [A-Z][a-z]+( [A-Z][a-z]+)?/g) ?? [])]
  .join(' ') }; }) });

/** Filler lines for each screen of the tour. */
const turnsSaid = (step, task) => ({ lines: JSON.parse(task.slice(
  task.lastIndexOf('\n[') + 1)).map((l) => (step.startsWith('turns-en')
  ? { screen: l.screen, en: richCopy() ? varied('en', l.screen)
    : 'The team sees this work in one place.' }
  : { id: l.id, ar: richCopy() ? varied('ar', l.id)
    : 'ترون هذا العمل في مكان واحد.' })) });

const block = (task, name) => JSON.parse(task.split(`[${name}]\n`)[1]
  .split(`\n[END ${name}]`)[0]);

/** A paid router reads each point; the stand-in places each on every
 * part, so a rehearsal touches them all. */
const routesFor = (task) => {
  const parts = JSON.parse(task.split('\n')[0].replace('Parts: ', ''));
  return { routes: block(task, 'POINTS').map(({ id }) =>
    ({ point: id, parts })) };
};

const glossSaid = (task) => ({ glosses: JSON.parse(task.slice(
  task.lastIndexOf('[{'))).map(({ key }) =>
  ({ key, gloss: 'A fixture line standing in.' })) });

/** A page comes back as it was, and no line is changed. */
const revisedSaid = (task) => {
  if (!task.includes('[PREVIOUS]')) return { lines: [] };
  const previous = block(task, 'PREVIOUS');
  return task.startsWith('Page "Home"') ? repaired(previous, task)
    : repaired(shortened(previous), task);
};

const openIds = (now, by, kind) => (now.open?.(by, kind) ?? [])
  .map((p) => p.id);

const END = { reason: 'finished', turns: 1, costMicros: 0,
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };

const call = async (r, name, input) =>
  (await r.dispatch(name, input)).text;

/** A long document is decided only once every part is read. */
export async function readAll(r, client, artifact) {
  const text = await call(r, 'artifact_read', { client, artifact });
  const names = [...new Set([...String(text).matchAll(
    /"name":"(\w+)"/g)].map((m) => m[1]))];
  const parts = [...['ledger', 'answers', 'reviews'].map((kind) =>
    ({ kind })), ...names.map((n) => ({ kind: 'sections', names: [n] }))];
  for (const part of parts) {
    for (let page = 1, more = true; more; page += 1) {
      const said = String(await call(r, 'artifact_read', { client, artifact,
        part, ...(page > 1 ? { cursor: page } : {}) }));
      more = Number(/"pages":(\d+)/.exec(said)?.[1] ?? 1) > page;
    }
  }
}

/** Reads the document, then records a review or passes it. */
export function reviewingSession(client, now, log) {
  return { async run(r) {
    const names = r.tools.map((t) => t.name);
    const { artifact, version } = now;
    const ref = { artifact, version };
    if (!names.includes('signoff_decide')) {
      await readAll(r, client, artifact);
    }
    if (names.includes('signoff_decide')) {
      const { signs } = await import(
        './make-testkit.mjs');
      log.push(`sign ${artifact}`);
      // a reviewer's open notes are carried as open items
      return signs(client, artifact, 'pass', version,
        ['marketing-strategist', 'arabic-editor', 'gulf-reader']
          .flatMap((by) => openIds(now, by, 'note'))).run(r);
    }
    log.push(`review ${artifact}`);
    // each reader closes only its own points, in the order they read
    const nth = log.filter((l) => l === `review ${artifact}`).length - 1;
    const agent = { 'website-brief': ['marketing-strategist'],
      'website-copy': ['arabic-editor', 'gulf-reader'] }[artifact]?.[nth] ?? '';
    const closes = openIds(now, agent).map((point) =>
      ({ point, how: 'fixed', words: 'Seen in this version.' }));
    await call(r, 'review_record', { client, ref, verdict: 'agree',
      ...(closes.length ? { closes } : {}) });
    r.emit({ kind: 'message', text: 'Reviewed.' });
    return END;
  } };
}

/** The cuts a writer makes in the legal sentences of the proof order. */
const CUTS = [[', payslip, salary file', ''], [', such as the Wage '
  + 'Protection System, end-of-service pay or e-invoicing', ''],
[', tax or payroll', ' or tax'], [' وقسيمة الراتب وملف الرواتب', ''],
['، مثل نظام حماية الأجور أو مكافأة نهاية الخدمة أو الفوترة الإلكترونية', '']];
const cutSaid = (task) => ({ to: CUTS.reduce((s, [a, b]) => s.replace(a, b),
  JSON.parse(task.slice(task.indexOf('{'), task.indexOf('}') + 1))
    .sentence) });
