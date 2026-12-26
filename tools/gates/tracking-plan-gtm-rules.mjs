// GTM and consent rules for check-tracking-plan.mjs.
const flag = (setting, severity, reason, fix) =>
  ({ setting, severity, reason, fix });

export function webContainerFlags(w = {}) {
  const out = [];
  if (w.googleTagCount > 1 || w.hardCodedGtag) {
    out.push(flag('google tag', 'error',
      'More than one Google tag or a hard-coded gtag beside GTM.',
      'Keep one Google tag per site; remove the pasted snippet.'));
  }
  if (!w.ownedByClient) {
    out.push(flag('ownership', 'error', 'The agency owns the container.',
      'The client owns the account; the agency is a user.'));
  }
  if ((w.admins || 0) < 2) {
    out.push(flag('access', 'warn', 'Fewer than two administrators.',
      'Add a second administrator from the client side.'));
  }
  if (!(w.environments || []).length) {
    out.push(flag('environments', 'warn', 'No QA environment.',
      'Create Dev or QA and test there before Live.'));
  }
  if (w.ecommerce && !w.ecommerceCleared) {
    out.push(flag('data layer', 'error',
      'Ecommerce object is not cleared before each push.',
      'Push ecommerce: null before every ecommerce event.'));
  }
  if (w.customHtmlTags > 0) {
    out.push(flag('custom html', 'warn',
      `${w.customHtmlTags} Custom HTML tags.`,
      'Use a template; keep a consent check on each.'));
  }
  return out;
}

export function consentFlags(c = {}, w = {}) {
  const out = [];
  if (c.mode === 'none') return out;
  if (!w.consentInitTrigger) {
    out.push(flag('consent default', 'error',
      'The consent default is not on Consent Initialization.',
      'Fire the default and CMP tag on Consent Initialization.'));
  }
  if (c.mode === 'advanced' && !(c.waitForUpdate > 0)) {
    out.push(flag('wait_for_update', 'warn', 'No wait_for_update set.',
      'Set 500 ms so an async banner can update before tags send.'));
  }
  if (!c.updateOnReturn) {
    out.push(flag('consent update', 'error',
      'Consent is updated only on click, not on return visits.',
      'Read the saved choice on every page load and call update.'));
  }
  const t = w.nonGoogleTags || { total: 0, withCheck: 0 };
  if (t.withCheck < t.total) {
    out.push(flag('tag consent', 'error',
      `${t.total - t.withCheck} non-Google tags have no consent check.`,
      'Add Require additional consent on each.'));
  }
  return out;
}

export function serverFlags(s = {}) {
  if (!s.planned) return [];
  const out = [];
  if ((s.instances || 0) < 2) {
    out.push(flag('server instances', 'error', 'Fewer than 2 instances.',
      'Run at least 2 so a restart does not drop events.'));
  }
  if (!s.previewServer) {
    out.push(flag('preview server', 'error', 'No preview server.',
      'Provision the preview server or preview fails.'));
  }
  if (!s.customDomain) {
    out.push(flag('server domain', 'warn', 'Default run.app domain.',
      'Map a subdomain of the client site.'));
  }
  if (!s.eventIdPassed) {
    out.push(flag('de-duplication', 'error', 'No event_id on server events.',
      'Pass event_id from the browser so counts do not double.'));
  }
  if (!s.monthlyCostAed) {
    out.push(flag('cost', 'warn', 'No monthly cost in AED approved.',
      'State the hosting cost in AED and get the client sign-off.'));
  }
  return out;
}
