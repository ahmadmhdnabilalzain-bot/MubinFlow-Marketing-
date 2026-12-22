// What the client's filed Privacy text says about cookies and holding
// time (W-SITE-DOCS). The measurement plan may say no more and no less.
export function privacyOf(legal) {
  const en = legal?.privacy?.en ?? '';
  return { noCookies: /\b(sets?|uses?) no cookies\b|\bno cookies\b/i.test(en),
    months: Number(/\bfor (\d+) months\b/i.exec(en)?.[1]) || null };
}

export const NO_COOKIES = 'This website sets no cookies and stores nothing '
  + 'in your browser.';

/** The plan's two consent fields: the filed text's own, or the site's
 * own setting where the text states nothing. */
export function consentOf(legal) {
  const said = privacyOf(legal);
  return { banner: said.noCookies ? NO_COOKIES : 'No marketing cookie is '
    + 'set by the site without the visitor\'s choice.',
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
