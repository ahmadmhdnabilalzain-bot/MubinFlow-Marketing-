// Snapchat rules for check-platform-build.mjs [S4230][S4233][S4234].
import { flag, weeklyResults } from './platform-flag.mjs';

const PLACEHOLDER = /\{\{|%\w+%|^(null|undefined|na)$/i;

export function snapBudget(b) {
  const { daily, targetCpa, bidStrategy, bidAed } = b.budget || {};
  const out = [];
  if (daily != null && daily < 5) {
    out.push(flag('budget', 'error', `Daily ${daily} is under the 5 `
      + 'minimum.', 'Raise the daily budget to at least 5.'));
  }
  if (bidStrategy === 'MIN_ROAS') {
    out.push(flag('bid', 'error', 'MIN_ROAS was deprecated in 2025.',
      'Use AUTO_BID or TARGET_COST.'));
  }
  if (bidAed != null && bidAed < 0.01) {
    out.push(flag('bid', 'error', 'Bid is under the AED 0.01 minimum.',
      'Set at least AED 0.01.'));
  }
  if (weeklyResults(daily, targetCpa) < 25) {
    out.push(flag('learning', 'warn', 'Under 25 results a week.',
      'Optimise a shallower goal or raise the budget.'));
  }
  return out;
}

export function snapGoal(b) {
  const g = b.optimizationGoal || '';
  const t = b.tracking || {};
  const out = [];
  if (g.startsWith('PIXEL_') && !t.pixel) {
    out.push(flag('goal', 'error', `${g} needs the Snap Pixel.`,
      'Install the pixel or pick a swipe goal.'));
  }
  if (g.startsWith('APP_') && b.destination !== 'app') {
    out.push(flag('goal', 'error', `${g} is an app goal on a web `
      + 'destination.', 'Use a pixel goal.'));
  }
  if (g === 'LEAD_FORM_SUBMISSIONS' && b.objective !== 'Leads') {
    out.push(flag('objective', 'error', 'Lead-form goal needs the Leads '
      + 'objective.', 'Switch the objective to Leads.'));
  }
  return out;
}

export function snapTracking(b) {
  const t = b.tracking || {};
  const out = [];
  if (t.pixel && t.capi && !t.dedupId) {
    out.push(flag('tracking', 'error', 'Pixel and CAPI have no shared '
      + 'dedup id.', 'Match client_dedup_id to event_id.'));
  }
  if (t.dedupId && PLACEHOLDER.test(String(t.dedupId))) {
    out.push(flag('tracking', 'error', 'The dedup id is a placeholder.',
      'Send the real order or event id.'));
  }
  if (t.capiMaxAgeDays > 37) {
    out.push(flag('tracking', 'error', 'CAPI events older than 37 days '
      + 'are refused.', 'Send events within 37 days.'));
  }
  if (t.dedupGapHours > 48) {
    out.push(flag('tracking', 'error', 'Copies more than 48 hours apart '
      + 'count twice.', 'Send both copies within 48 hours.'));
  }
  return out;
}

export function snapCreative(b) {
  const c = b.creative || {};
  const out = [];
  if (c.ratio && c.ratio !== '9:16') {
    out.push(flag('creative', 'error', `Ratio ${c.ratio}; Snap needs 9:16.`,
      'Supply vertical files.'));
  }
  if (c.seconds != null && (c.seconds < 3 || c.seconds > 180)) {
    out.push(flag('creative', 'error', 'Length must be 3 to 180 seconds.',
      'Trim or extend the video.'));
  }
  if (c.height && c.height < 1920) {
    out.push(flag('creative', 'warn', 'Under 1080 x 1920.',
      'Supply 1080 x 1920.'));
  }
  if (b.frequencyCap && b.multiFormat) {
    out.push(flag('placement', 'error', 'A frequency cap blocks '
      + 'multi-format delivery.', 'Drop the cap or the mixed formats.'));
  }
  return out;
}
