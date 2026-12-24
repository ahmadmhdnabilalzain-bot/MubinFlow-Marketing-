// What no public word of ours may say (LEDGER 4zf, 4zg), checked by code
// in both languages: our offer is one complete system, not modules; no
// other brand is named; no work is said to vanish; nothing is promised
// about people's jobs; and MubinFlow - Marketing is not sold by demo.
const ours = 'owner, LEDGER 4z';

/** True of the positioning of our own brand or product. */
export const isOwnPositioning = (p) => [p?.difference ?? []].flat()
  .some((l) => String(l?.source ?? '').startsWith(ours));

const RULES = [
  ['another brand is never named in our public work',
    /\b(odoo|zoho)\b|أودو|اودو|زوهو/i],
  ['our offer is one complete system, never modules',
    /\b(our|your|choose|pick|add|buy)\s+(\w+\s+)?modules?\b|وحداتنا/i],
  ['no work is said to vanish: say less of it, as much as possible',
    new RegExp('\\b(no( more)?|zero|without any|never any) '
      + '(paperwork|manual work|documentation)\\b|\\bfully automated\\b|'
      + '\\bpaperless\\b|بلا أي عمل يدوي|بدون أي عمل يدوي|بلا أوراق', 'i')],
  ['say the need for a team, never a promise about people\'s jobs',
    new RegExp('\\b(replaces? your (staff|employees|people)|cut(s|ting)? '
      + '(jobs|staff|headcount)|lay(ing)? off|fire your|save on salaries|'
      + 'redundanc(y|ies))\\b|استغن[ِيى]? عن موظف|تسريح الموظفين', 'i')],
  ['the customer app is on no app store yet (4zd)',
    new RegExp('(?<!not )\\b(download|get|available)\\b[^.]{0,40}'
      + '\\b(app store|google play)\\b|متجر التطبيقات|جوجل بلاي', 'i')],
  ['in our own copy say smart, not AI (4kl)',
    /\bAI\b|\b[Aa]rtificial [Ii]ntelligence\b|الذكاء الاصطناعي/],
  ['MubinFlow - Marketing is used directly, never sold by a demo',
    /MubinFlow - Marketing demo\b|demo of MubinFlow - Marketing\b/i],
];

/** Why this text breaks the positioning, one line a rule broken. */
export function brandFaults(text) {
  return RULES.flatMap(([why, re]) => {
    const hit = re.exec(String(text))?.[0];
    return hit ? [`"${hit}": ${why}`] : [];
  });
}
