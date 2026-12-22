// The Arabic lines of the brand sheet (W-SITE-DOCS): the sample line, the
// replacements, the words not used and the written formats. They pass the
// Arabic gate in one call; a rewrite that loses a point is refused.
import { gateOnce } from './site-gate-lines.mjs';

const ARABIC = /[\u0600-\u06FF]/;
const list = (v) => (Array.isArray(v) ? v : []);

/** True when the order's brief puts "smart" before AI. */
export const smartLeads = (f) => [...list(f.forbidden),
  ...list(f.restrictions)].some((x) =>
  /\bsmart leads\b|short word for smart/i.test(x));

const line = (id, ar, en, holds) => ({ id, ar, en, holds });
/** A term the sheet quotes: the gate may only correct its spelling. */
const kept = (id, ar, en) => ({ ...line(id, ar, en, () => true),
  quoted: true });
const arabic = (x) => ARABIC.test(x) && !/[A-Za-z]/.test(x);

function linesFor(own, smart) {
  return [
    line('sample', 'أرسلوا طلبكم عبر النموذج.',
      'Send your request through the form.', arabic),
    line('crm-use', own ? 'النظام المتكامل لقطاعكم' : 'برنامج سجلات العملاء',
      own ? 'the all-in-one system for your sector'
        : 'customer records software', arabic),
    line('erp-use', own ? 'النظام المتكامل لقطاعكم' : 'برنامج تنظيم الموارد',
      own ? 'the all-in-one system for your sector'
        : 'resource planning software', arabic),
    kept('crm-not', 'إدارة علاقات العملاء',
      'customer relationship management (CRM)'),
    kept('erp-not', 'تخطيط موارد المؤسسات',
      'enterprise resource planning (ERP)'),
    ...(smart ? [kept('ai-not', 'الذكاء الاصطناعي',
      'artificial intelligence'),
    line('smart', 'ذكي', 'smart', (x) => /^ذكي/.test(x))] : []),
    line('date', '21 ديسمبر 2026', '21 December 2026',
      (x) => /^21 ديسمبر 2026$/.test(x)),
    line('time', '2:30 م', '2:30pm', (x) => /^2:30 ?(م|مساءً)$/.test(x)),
    line('unit', '5 كيلومترات', '5 kilometres',
      (x) => /^5 /.test(x) && arabic(x))];
}

/** { id: { ar, en } }, every line gated once. */
export async function gatedLines(ctx, own, smart) {
  const want = linesFor(own, smart);
  const out = await gateOnce(ctx, 'sheet-lines',
    want.map(({ id, ar, en, quoted }) => ({ id, ar, en, quoted })),
    (back) => want.filter((w) => !w.holds(String(
      back.find((l) => l.id === w.id)?.ar ?? '')))
      .map((w) => `line ${w.id} lost its point`));
  return Object.fromEntries(want.map((w) => [w.id,
    { ar: out.find((l) => l.id === w.id).ar, en: w.en }]));
}

export const formatsOf = (l) => [
  ['date', l.date.ar, 'Day, month name, year. Numeric, day first '
    + '(21/12/2026), in data fields only.'],
  ['time', l.time.ar, '12-hour clock with ص or م, UAE time; English '
    + 'copy writes 2:30pm.'],
  ['price', 'No price is shown', 'Prices are not published'],
  ['phone', '+971 then the number', 'Country code first'],
  ['percentage', '50%', 'Figure then sign'],
  ['unit', l.unit.ar, 'The unit written in full; English 5 kilometres.']]
  .map(([kind, written, readAloud]) => ({ kind, written, readAloud }));

/** The suite's own reason is the agency's own site's only. */
export function wordsNotUsed(l, own) {
  const reason = own ? 'Each product is an all-in-one system for its '
    + 'sector; it is never called by this name.'
    : 'Software shorthand is not used on this site.';
  const use = (x) => `${x.ar} (${x.en})`;
  const entry = (word, gloss, x) => ({ word, gloss, reason,
    useInstead: use(x) });
  const names = [
    entry('CRM', 'customer records software', l['crm-use']),
    entry('ERP', 'resource planning software', l['erp-use']),
    entry(l['crm-not'].ar, l['crm-not'].en, l['crm-use']),
    entry(l['erp-not'].ar, l['erp-not'].en, l['erp-use'])];
  if (!l.smart) return names;
  const rule = 'The signed brief: smart leads. AI only where accurate and '
    + 'in context, never in a headline idea or as the emphasis, never for '
    + 'our agency\'s own work.';
  return [...names, ...[['AI', 'artificial intelligence'],
    [l['ai-not'].ar, l['ai-not'].en]].map(([word, gloss]) => ({ word,
    gloss, reason: rule, useInstead: use(l.smart) }))];
}
