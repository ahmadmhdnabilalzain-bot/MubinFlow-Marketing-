// The free check of the measurement plan (W-SITE-DOCS), one line for
// each thing its signer checks: a plan without it is not sent to a paid
// review. Pure.
import {
  DECISIONS, appProducts, eventNames,
} from './site-plan-rules.mjs';
import { privacyOf } from './site-privacy.mjs';
import { uaeToday } from './uae-today.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

const baseline = (b, f) => {
  const want = list(f.baseline);
  const rows = list(b.baselineAudit?.baseline);
  if (rows.length !== (want.length || 1)) {
    return ['the baseline has a row the signed brief does not'];
  }
  const same = !want.length || want.every((w) => rows.some((r) =>
    r.figure === String(w.number)
    && (typeof w.value?.value === 'number'
      ? r.value?.value === w.value.value : !!r.value?.notKnown)));
  return same ? [] : ['the baseline is not the signed brief\'s'];
};

const products = (b, f) => {
  const said = /by product: ([^]*?)\.(?: |$)/.exec(b.events?.expected ?? '');
  const wrong = appProducts(f).filter((p) => said?.[1].includes(p.name));
  return wrong.map((p) => `${p.name} is listed as a form product`);
};

const decisions = (b) => list(b.decisions)
  .filter((d) => !DECISIONS.some((x) => x.decision === d.decision))
  .map((d) => `the decision "${d.decision}" has no data planned for it`);

const counted = (b, f) => (eventNames(f).length
  && !list(b.dataSources?.sources).some((s) => /server/i.test(s.source))
  ? ['the events are counted by nothing named in the data sources'] : []);

const tags = (b) => ['utm_source', 'utm_medium', 'utm_campaign']
  .filter((p) => !list(b.utmRules?.allowedValues)
    .some((r) => r.parameter === p && list(r.values).length))
  .map((p) => `the link rules have no ${p}`);

const attribution = (b) => {
  const at = b.attributionStance ?? {};
  return [...['channelQuestion', 'campaignQuestion']
    .filter((k) => !/Not answered/.test(at[k] ?? ''))
    .map((k) => `${k}: no source is captured to answer it`),
  ...(/inbox.*wins[^]*[Tt]est[^]*spam[^]*twice/.test(at.tolerances ?? '')
    ? [] : ['no rule reconciles the count with the inbox'])];
};

const built = (b, f) => eventNames(f).filter((e) => !list(b.buildList)
  .some((t) => t.task.includes(e)))
  .map((e) => `the build list does not cover ${e}`);

const consent = (b) => (/(filed Privacy text|Proposed)[^]*mailbox/
  .test(b.consentPrivacy?.personalDataRule ?? '') ? []
  : ['cookies and holding time name no basis']);

const owners = (b) => list(b.kpiMap)
  .filter((k) => !/Owner: [a-z-]+; read \w+ly\./.test(k.dataSource ?? ''))
  .map((k) => `the measure "${k.kpi}" names no owner and rhythm`);

const targets = (b, f) => ((f.targetValue ?? null) === null
  && (list(b.kpiMap).some((k) => k.target?.value !== undefined)
    || list(b.growthTargets?.rows).length)
  ? ['a target is set that no signed document gives'] : []);

const events = (b) => list(b.events?.list).flatMap((e) => [
  ...(e.valueAed === '0.00' ? [] : [`${e.event}: a value is invented`]),
  ...list(e.parameters).filter((p) => !['product', 'language'].includes(p))
    .map((p) => `${e.event}: the parameter ${p} is not allowed`)]);

const cookies = (b, f) => (privacyOf(f.legal).noCookies
  && /cookie/i.test(b.consentPrivacy?.personalDataRule
    ?.replace(/"[^"]*"/g, '') ?? '')
  ? ['the data rule speaks of a cookie the filed text rules out'] : []);

const dates = (b) => (list(b.buildList).some((t) => t.due
  < uaeToday())
  ? ['the build list has a date in the past'] : []);

export function planFaults(document, f) {
  const b = document.body ?? {};
  return [...[baseline, products, decisions, counted, tags, attribution,
    built, consent, owners,
    targets, events, cookies, dates].flatMap((check) => check(b, f)),
  ...(list(document.envelope?.handOff).length ? []
    : ['the hand-off is empty'])].map((x) => `site-guard: ${x}`);
}
