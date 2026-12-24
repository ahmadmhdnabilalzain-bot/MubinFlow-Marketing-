// The parts of a website document that code alone fills, as the signed
// facts give them now and as the waiting document holds them. A
// difference means its source was corrected since it was built.
import { isDeepStrictEqual } from 'node:util';
import { clientWords } from './site-client-words.mjs';
import { formEnglish, hasContact } from './site-contact-form.mjs';
import { legalQuestions } from './site-legal-offer.mjs';
import { codeChanges } from './site-legal-subjects.mjs';
import { englishOfScreen } from './site-first-screen.mjs';
import { missingLegal } from './site-legal.mjs';
import { planBody } from './site-plan-doc.mjs';
import { rowsByCode } from './site-rows.mjs';
import { turnScreens } from './site-turns.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const PAGE = ['name', 'action', 'priority', 'sections', 'screens'];
const pick = (row) => Object.fromEntries(PAGE
  .filter((k) => row[k] !== undefined).map((k) => [k, row[k]]));

const english = (s) => (s ? { headline: s.headline.en, lead: s.lead.en,
  actions: s.actions.map((a) => a.label.en), live: s.liveMark.en,
  demo: s.demoLabel?.en, menu: s.menu.map((m) => m.en) } : null);

const expectedScreen = (concept) => {
  const en = englishOfScreen(concept);
  return en ? { headline: en.headline, lead: en.lead, actions: en.actions,
    live: en.liveMark, demo: en.demoLabel, menu: en.menu } : null;
};

const briefRows = {
  now: (f) => ({ proof: list(f.proof), pages: rowsByCode(f).map(pick) }),
  held: (body) => ({ proof: list(body.audienceAndProof?.proof),
    pages: list(body.pages).map(pick) }),
};

const copyRows = {
  now: (f, concept) => ({ pages: f.pages
    .filter((p) => !missingLegal(f, p)).length,
  turns: turnScreens(concept, f.products).map((s) => s.screen),
  screen: expectedScreen(concept),
  footer: list(f.footer?.lines).map(() => true),
  form: hasContact(f) ? formEnglish(f) : null,
  legal: [...legalQuestions(f), ...codeChanges(f)].map((q) => q.from) }),
  held: (body, f) => {
    const home = list(body.pages).find((p) => p.path === '/')?.text
      ?.en?.body ?? '';
    return { pages: list(body.pages).length,
      turns: list(body.turns).map((t) => t.screen),
      screen: english(body.firstScreen),
      footer: list(f.footer?.lines).map((line) => home.includes(line)),
      form: body.contactForm ? Object.fromEntries(Object.entries(
        body.contactForm).map(([k, v]) => [k, v.en])) : null,
      legal: list(body.legalChanges).filter((c) => c.why !== 'language')
        .map((c) => c.from) };
  },
};

const sheetRows = {
  now: (f) => list(f.live).map(() => true),
  held: (body, f) => list(f.live).map((name) =>
    JSON.stringify(body.namesAndTerms ?? []).includes(name)),
};

/** The plan's measuring choices; its dates move with the day. */
const planParts = (b) => ({
  baseline: list(b.baselineAudit?.baseline)
    .map((r) => ({ figure: r.figure, value: r.value })),
  events: b.events?.list, links: b.utmRules, sources: b.dataSources,
  decisions: b.decisions, consent: b.consentPrivacy,
  tasks: list(b.buildList).map((t) => t.task),
  measures: list(b.kpiMap).map((k) => [k.eventsOrSource, k.dataSource]) });

const planRows = {
  now: (f) => planParts(planBody(f)),
  held: (body) => planParts(body),
};

const ROWS = { 'measurement-plan': planRows,
  'website-brief': briefRows, 'website-copy': copyRows,
  'arabic-brand-sheet': sheetRows };

export function codeChanged(artifact, facts, concept, body) {
  const rows = ROWS[artifact];
  if (!rows) return false;
  return !isDeepStrictEqual(clientWords(rows.now(facts, concept)),
    rows.held(body, facts));
}
