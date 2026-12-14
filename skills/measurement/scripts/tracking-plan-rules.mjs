// Rules for check-tracking-plan.mjs. Each returns flags:
// { setting, severity: 'error' | 'warn', reason, fix }.
const flag = (setting, severity, reason, fix) =>
  ({ setting, severity, reason, fix });

export function propertyFlags(p = {}) {
  const out = [];
  if (p.timeZone && !/dubai/i.test(p.timeZone)) {
    out.push(flag('time zone', 'warn',
      `Time zone is ${p.timeZone}; daily totals will not match the till.`,
      'Set the property to (GMT+04:00) Dubai before launch.'));
  }
  if (p.currency && p.currency !== 'AED') {
    out.push(flag('currency', 'warn', `Currency is ${p.currency}.`,
      'Use AED unless the client sells in another currency.'));
  }
  if (p.retentionMonths !== 14) {
    out.push(flag('retention', 'error',
      `Retention is ${p.retentionMonths}; standard maximum is 14.`,
      'Set event data retention to 14 months on day one.'));
  }
  if (p.googleSignals && !p.privacyNoticeNamesSignals) {
    out.push(flag('google signals', 'warn',
      'Google signals is on but the notice does not name it.',
      'Turn it off or have the compliance pack settle the wording.'));
  }
  return out;
}

export function identityFlags(p = {}) {
  const out = [];
  const needsId = ['blended', 'observed'].includes(p.reportingIdentity);
  if (needsId && !p.hasUserId) {
    out.push(flag('reporting identity', 'warn',
      `${p.reportingIdentity} identity without User-ID adds thresholds.`,
      'Use device based, or send a User-ID at login.'));
  }
  if (p.userIdIsPersonal) {
    out.push(flag('user id', 'error',
      'The User-ID is an email, phone or name.',
      'Send an internal key, never personal data.'));
  }
  return out;
}

export function keyEventFlags(p = {}) {
  const out = [];
  const keys = p.keyEvents || [];
  if (keys.length > 30) {
    out.push(flag('key events', 'error', `${keys.length} key events; limit 30.`,
      'Archive unused key events.'));
  } else if (keys.length > 6) {
    out.push(flag('key events', 'warn', `${keys.length} key events.`,
      'Keep 3 to 6; one business action, one key event.'));
  }
  for (const k of keys.filter((n) => n.length > 40)) {
    out.push(flag('key events', 'error', `${k} is over 40 characters.`,
      'Rename it; the key event suffix is lost above 40.'));
  }
  const noisy = keys.filter((n) => /scroll|page_view|video|click$/.test(n));
  if (noisy.length) {
    out.push(flag('key events', 'warn',
      `Engagement events marked as key events: ${noisy.join(', ')}.`,
      'Mark only money or booked-lead steps.'));
  }
  if (p.lookbackDays && ![30, 60, 90].includes(p.lookbackDays)) {
    out.push(flag('lookback', 'error', `Lookback ${p.lookbackDays} days.`,
      'Choose 30, 60 or 90 days for key events.'));
  }
  return out;
}

export function filterFlags(p = {}) {
  const out = [];
  const f = p.internalFilter;
  if (!f || f.state === 'none') {
    out.push(flag('internal traffic', 'warn', 'No internal traffic filter.',
      'Define the office IPs and create the filter in testing.'));
  } else if (f.state === 'active' && !f.testedInDebugView) {
    out.push(flag('internal traffic', 'error',
      'The filter is active but was not tested; excluded data is lost.',
      'Set it to testing, check traffic_type in DebugView, then activate.'));
  }
  if (!p.bigqueryLinked) {
    out.push(flag('bigquery', 'warn', 'BigQuery is not linked.',
      'Link now; history before the link cannot be exported.'));
  }
  return out;
}

export function crossDomainFlags(p = {}) {
  const hosts = p.externalHosts || [];
  const listed = p.crossDomains || [];
  const missing = hosts.filter((h) => !listed.includes(h));
  return missing.map((h) => flag('cross-domain', 'error',
    `${h} is in the journey but not in the cross-domain list.`,
    'Add it, and to unwanted referrals if it is a payment host.'));
}
