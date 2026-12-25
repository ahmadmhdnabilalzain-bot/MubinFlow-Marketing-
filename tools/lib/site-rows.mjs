// Each page row of the website brief (W-SITE-DOCS): purpose, sections,
// screens and its own action, from the signed documents. Purposes are
// whole sentences; nothing a client approves is cut.
import { wayWords } from './main-way.mjs';
import { LEGAL, slugOf } from './site-facts.mjs';
import { missingLegal } from './site-legal.mjs';
import { whole } from './site-sentences.mjs';
import { tongues } from './scope-languages.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const stop = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);

/** The live product a page is about, if it is about one. */
export const productOf = (name, f) => list(f.products)
  .find((p) => p.name.toLowerCase().includes(name.toLowerCase()));

const oneAction = (p) => (p.kind === 'app'
  ? `${p.label} ${p.name}: opens the client app`
  : `${p.label}: opens Contact with ${p.name} preselected`);

export function actionOf(name, f) {
  const own = productOf(name, f);
  if (own?.kind) return oneAction(own);
  if (LEGAL.test(name)) return 'Read the text';
  if (/^contact/i.test(name)) return 'Send the contact form';
  const all = list(f.products).filter((p) => p.kind);
  if (name.toLowerCase() === 'home' && all.length) {
    return all.map(oneAction).join('; ');
  }
  // the client's own action; a site of listed products keeps theirs
  return f.action && !all.length ? wayWords(f) : 'Open the contact form';
}

/** The signed line of what the business is, never naming it bare. */
const brandLine = (f) => String(f.brand ?? '').split(/(?<=\.)\s+/)[0]
  .replace(new RegExp(`^${f.client} is\\b`), 'The company is');

function sentencesOf(name, f) {
  const own = productOf(name, f);
  if (name.toLowerCase() === 'home') {
    const all = list(f.products).map((p) => p.name);
    const names = [all.slice(0, -1).join(', '), all.at(-1)]
      .filter(Boolean).join(' and ');
    return { must: [brandLine(f)
      || 'Say what the business offers and lead to the main action.',
    ...(names ? [`Shows ${all.length > 2 ? 'every' : 'both'} product${
      all.length > 2 ? '' : 's'}: ${names}.`] : [])],
    may: list(f.products).filter((p) => p.kind)
      .map((p) => stop(oneAction(p))) };
  }
  if (own) return { must: [stop([own.name, own.about].filter(Boolean)
    .join(' '))],
    may: [...(own.kind === 'app' && f.approvalPromise
      ? [f.approvalPromise] : []),
    'Shown with its own screens and its own action.'] };
  if (LEGAL.test(name)) return { must: [
    `The client's own ${name} text, in ${tongues(f)}.`,
    stop(f.legalRule || 'Carried as filed, legal substance kept')],
    may: [] };
  if (/^contact/i.test(name)) return { must: [stop(`Takes ${
    f.lead ? f.lead.replace(/^A /, 'a ') : 'the contact request'}`)],
  may: [] };
  const extra = list(f.sections?.[name]).map((s) => stop(
    `${s.name}, stated as an aim only: ${s.text || 'as signed'}`));
  return { must: [...extra, brandLine(f) || `The ${name} page, as `
    + 'confirmed in the signed brief.'].filter(Boolean), may: [] };
}

const clip = (xs) => xs.map((x) => String(x).trim()).filter(Boolean);

function sectionsOf(name, f) {
  const own = productOf(name, f);
  // a concept's own line may name the brand bare: never carried on
  const layout = list(f.concept.layout).map((l) => String(l)
    .replace(new RegExp(`\\b${f.client} is\\b`, 'g'), 'the company is'));
  if (name.toLowerCase() === 'home') return clip(layout);
  if (own) return clip([`What ${own.name} covers`,
    ...layout.filter((l) => l.includes(own.name) && /tour/i.test(l)),
    oneAction(own)]);
  const named = list(f.sections?.[name]).map((s) => `${s.name} (an aim, `
    + `never a claim of fact)${s.text ? `: ${s.text}` : ''}`);
  if (/^contact/i.test(name)) return ['The contact form, with a product '
    + 'choice, for a demo or an inquiry'];
  if (LEGAL.test(name)) return [`The ${name} text as filed${
    /language/i.test(f.legalRule ?? '')
      ? ', re-edited for language only' : ''}`];
  return clip(['What the company is', ...named]);
}

/** `names` after `head`, in as many rows of 300 characters as needed. */
const rowsOf = (head, names) => names.reduce((rows, n) => {
  const last = rows.at(-1);
  if (last && `${last}, ${n}`.length <= 300) rows[rows.length - 1] += `, ${n}`;
  else rows.push(`${head}: ${n}`);
  return rows;
}, []);

function screenRows(p) {
  const used = list(p.used);
  const rest = p.screens.filter((s) => !used.includes(s));
  const head = `${p.name} (demo, fictional data)`;
  if (!used.length) return rowsOf(`${head}, supplied`, rest);
  return [...rowsOf(`${head}, used by the concept`, used),
    ...rowsOf(`${head}, also available`, rest)];
}

function screensOf(name, f) {
  const own = productOf(name, f);
  const of = own ? [own] : name.toLowerCase() === 'home'
    ? list(f.products) : [];
  return of.filter((p) => p.screens?.length).flatMap(screenRows);
}

/** Each page row's parts that no writer touches. */
export const rowsByCode = (f) => f.pages.map((name) => {
  const screens = screensOf(name, f);
  return { name, action: actionOf(name, f),
    priority: missingLegal(f, name) ? 'later' : 'must',
    sections: sectionsOf(name, f),
    ...(screens.length ? { screens } : {}) };
});

export function pageRows(f) {
  return rowsByCode(f).map(({ name, ...code }) => {
    const { must, may } = sentencesOf(name, f);
    return { name, purpose: whole(must, may), ...code };
  });
}
