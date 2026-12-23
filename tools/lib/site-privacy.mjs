// What the client's filed Privacy text says about cookies and holding
// time (W-SITE-DOCS). The measurement plan may say no more and no less.
export function privacyOf(legal) {
  const en = legal?.privacy?.en ?? '';
  return { noCookies: /\b(sets?|uses?) no cookies\b|\bno cookies\b/i.test(en),
    months: Number(/\bfor (\d+) months\b/i.exec(en)?.[1]) || null };
}

export const NO_COOKIES = 'This website sets no cookies and stores nothing '
  + 'in your browser.';

const ANALYTICS = 'The filed Privacy text allows analytics cookies; this '
  + 'plan\'s count sets none, and no marketing cookie is set without the '
  + 'visitor\'s choice.';
const CHOICE = 'No marketing cookie is set by the site without the '
  + 'visitor\'s choice.';
const bannerOf = (en, said) => {
  if (said.noCookies) return NO_COOKIES;
  return /\banalytics cookies?\b/i.test(en) ? ANALYTICS : CHOICE;
};

const LEAD = 'No personal data in events or links. ';
const RULE_MAX = 300;

/** The plan's data rule: the filed text's own sentences on how long it
 * holds a message, never a shorter retelling of them. */
export function dataRule(legal) {
  const en = legal?.privacy?.en ?? '';
  const { months } = privacyOf(legal);
  if (!months) {
    return `${LEAD}Proposed: request emails stay 12 months in the company `
      + 'mailbox, until your Privacy text states it.';
  }
  const said = en.split(/(?<=\.)\s+/).map((s) => s.trim())
    .find((s) => /\b\d+ months\b/i.test(s));
  const days = /\bup to (\d+) days\b/i.exec(en)?.[1];
  const quoted = `${LEAD}As the filed Privacy text states for the company `
    + `mailbox: "${said}"`;
  const host = days ? ` The hosting copy: up to ${days} days.` : '';
  if ((quoted + host).length <= RULE_MAX) return quoted + host;
  return `${LEAD}Held in the company mailbox as the filed Privacy text `
    + `states, for ${months} months; read it for when the period starts.`;
}

/** The plan's two consent fields: the filed text's own, or the site's
 * own setting where the text states nothing. */
export function consentOf(legal) {
  const said = privacyOf(legal);
  return { banner: bannerOf(legal?.privacy?.en ?? '', said),
    retentionMonths: said.months ?? 12 };
}

/** Why a plan contradicts the filed Privacy text; [] when it does not. */
export function privacyFaults(body, legal) {
  const said = privacyOf(legal);
  const plan = body.consentPrivacy ?? {};
  const out = [];
  if (said.noCookies && !/\bno cookies\b/i.test(plan.banner ?? '')) {
    out.push('site-guard: the filed Privacy text says no cookies; the plan '
      + 'does not');
  }
  if (said.months && plan.retentionMonths !== said.months) {
    out.push(`site-guard: the filed Privacy text holds data ${said.months} `
      + `months; the plan says ${plan.retentionMonths}`);
  }
  return out;
}
