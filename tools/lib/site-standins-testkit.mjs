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
export const pageText = (h1, first, block, part) =>
  `# ${h1}\n\n${first ? `${first} ` : ''}${block}\n\n## ${part} one`
  + `\n\n${block}\n\n## ${part} two\n\n${block}`;

export function standInSeat(log, dieAt = null) {
  return async ({ step, task, facts: sheet }) => {
    const facts = /-ar(-|$)/.test(step) ? null : sheet;
    if (step === dieAt) throw new Error(`the process died at ${step}`);
    log.push(step);
    if (step === 'headline-ar') return json({ arabic: AR });
    if (step.startsWith('answers-')) return json(answersTo(task));
    if (step.startsWith('restate-')) return json({ text: restated(task) });
    if (step.startsWith('legal-fix-')) return json(cutSaid(task));
    if (/^(first-screen|contact-form)-ar$/.test(step)) {
      return json(screenAr(task));
    }
    if (step.startsWith('turns-')) return json(turnsSaid(step, task));
    const page = task.match(/^Page "([^"]+)"/)[1];
    if (facts) {
      const home = page === 'Home';
      const heading = home ? facts.concept.headline.en : page;
      const foot = home ? facts.footer?.lines ?? [] : [];
      const [one, two] = buttonsOf(task);
      return json({ heading, english: pageText(heading, '', SAMPLE,
        'Section').replace('## Section one', `## ${task.match(
        /Hold a "## ([^"]+)"/)?.[1] ?? 'Section one'}`).replace(
        /(## Vision\n\n)/, '$1We aim higher. ')
        + (foot.length ? `\n\n---\n${foot.join('\n')}` : ''),
        ctaLabel: one ?? 'Send the form', ctaLabel2: two, titleEn: page,
        descriptionEn: `The ${page} page.` });
    }
    const ar = AR;
    const h1 = task.match(/picked Arabic headline "([^"]+)"/)?.[1]
      ?.replace('تؤديه', 'تؤدونه').replace('شاهد ', 'شاهدوا ')
      ?? (page === 'Home' ? ar : AR.split('،')[0]);
    const [, under] = JSON.parse(task.split('[ENGLISH]\n')[1]
      .split('\n[END ENGLISH]')[0]).english.split('\n---\n');
    const foot = under ? `\n\n---\n${under}` : '';
    let arabic = pageText(h1, '', AR_BLOCK, 'القسم') + foot;
    if (task.includes('## الرؤية')) arabic = arabic.replace('## القسم one',
      '## الرؤية');
    return json({ arabic,
      gloss: 'A fixture line standing in.',
      ctaLabelAr: ar, ctaLabel2Ar: ar, titleAr: ar.slice(0, 60),
      descriptionAr: ar });
  };
}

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
  task.lastIndexOf('[{'))).map(({ id, en }) => ({ id, ar: [AR.split('،')[0],
  ...(/UAE/.test(en) ? ['الإمارات'] : []),
  ...(en.match(/MubinFlow - [A-Z][a-z]+( [A-Z][a-z]+)?/g) ?? [])]
  .join(' ') })) });

/** Filler lines for each screen of the tour. */
const turnsSaid = (step, task) => ({ lines: JSON.parse(task.slice(
  task.lastIndexOf('\n[') + 1)).map((l) => (step.startsWith('turns-en')
  ? { screen: l.screen, en: 'The team sees this work in one place.' }
  : { id: l.id, ar: 'ترون هذا العمل في مكان واحد.' })) });

const openIds = (now, by, kind) => (now.open?.(by, kind) ?? [])
  .map((p) => p.id);

const END = { reason: 'finished', turns: 1, costMicros: 0,
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };

const call = async (r, name, input) =>
  (await r.dispatch(name, input)).text;

/** Reads the document, then records a review or passes it. */
export function reviewingSession(client, now, log) {
  return { async run(r) {
    const names = r.tools.map((t) => t.name);
    const { artifact, version } = now;
    const ref = { artifact, version };
    await call(r, 'artifact_read', { client, artifact });
    if (names.includes('signoff_decide')) {
      const { signs } = await import(
        './make-testkit.mjs');
      log.push(`sign ${artifact}`);
      // a reviewer's open notes are carried as open items
      return signs(client, artifact, 'pass', version,
        openIds(now, 'marketing-strategist', 'note')).run(r);
    }
    log.push(`review ${artifact}`);
    const agent = artifact === 'website-brief' ? 'marketing-strategist' : '';
    const closes = openIds(now, agent).map((point) =>
      ({ point, how: 'fixed' }));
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
