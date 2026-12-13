// TikTok rules for check-platform-build.mjs [S4204][S4202][S4208].
import { flag, weeklyResults } from './platform-flag.mjs';

const USD_AED = 3.6725;
const SENSITIVE = ['health', 'medical', 'id_number', 'religion',
  'political', 'sexual'];

export function tiktokBudget(b) {
  const { adGroupDaily, campaignDaily, targetCpa, bid } = b.budget || {};
  const out = [];
  if (adGroupDaily && adGroupDaily < 20 * USD_AED) {
    out.push(flag('budget', 'error', `Ad group daily ${adGroupDaily} is `
      + 'under the USD 20 minimum (about AED 74).',
    'Raise it to at least AED 74.'));
  }
  if (campaignDaily && campaignDaily < 50 * USD_AED) {
    out.push(flag('budget', 'error', `Campaign daily ${campaignDaily} is `
      + 'under the USD 50 minimum (about AED 184).',
    'Raise it to at least AED 184.'));
  }
  if (targetCpa && adGroupDaily && adGroupDaily < 10 * targetCpa) {
    const sev = bid === 'target_cost' ? 'error' : 'warn';
    out.push(flag('budget', sev, `Daily ${adGroupDaily} is under 10 times `
      + `the CPA ${targetCpa}; learning needs it.`,
    `Raise to ${10 * targetCpa} or merge ad groups.`));
  }
  if (weeklyResults(adGroupDaily, targetCpa) < 25) {
    out.push(flag('learning', 'warn', 'Under 25 results a week.',
      'Optimise a shallower event or raise the budget.'));
  }
  return out;
}

export function tiktokTracking(b) {
  const t = b.tracking || {};
  const site = ['website', 'booking_link'].includes(b.destination);
  if (!site) return [];
  const out = [];
  if (!t.pixel && !t.eventsApi) {
    out.push(flag('tracking', 'error', 'A web goal needs the pixel or '
      + 'Events API.', 'Install both and test the event.'));
  } else if (t.pixel && t.eventsApi && !t.eventId) {
    out.push(flag('tracking', 'error', 'Pixel and Events API send the '
      + 'same events without a shared event_id.',
    'Share one event_id so the copies merge.'));
  } else if (!(t.pixel && t.eventsApi)) {
    out.push(flag('tracking', 'warn', 'Only one channel sends events.',
      'Add the Events API as a second channel.'));
  }
  return out;
}

export function tiktokSetup(b) {
  const out = [];
  if (b.smartPlus && b.mixSparkAndNonSpark) {
    out.push(flag('smart+', 'error', 'Smart+ Web cannot mix Spark and '
      + 'non-Spark ads.', 'Use one kind, or build manually.'));
  }
  const a = b.audience || {};
  if (a.customSize != null && a.customSize < 1000) {
    out.push(flag('audience', 'error', 'A custom audience needs 1,000 '
      + 'matched users.', 'Widen the source or drop the audience.'));
  }
  if (a.share != null && a.share < 0.5) {
    out.push(flag('audience', 'warn', 'The audience is narrow; broad '
      + 'audiences learn faster.', 'Open targeting; use creative.'));
  }
  if (b.hybrid && (b.hybrid.conversions < 5 || b.hybrid.days < 3)) {
    out.push(flag('bid', 'warn', 'Hybrid bidding switch before 5 '
      + 'conversions and 3 days.', 'Wait, then set the 3-day CPA.'));
  }
  return out;
}

export function tiktokCreative(b) {
  const c = b.creative || {};
  const out = [];
  if (c.width && (c.width < 540 || c.height < 960)) {
    out.push(flag('creative', 'error', 'Video is under 540 x 960.',
      'Supply 9:16 at 540 x 960 or more.'));
  }
  if (c.ratio && c.ratio !== '9:16') {
    out.push(flag('creative', 'warn', `Ratio ${c.ratio}; vertical is `
      + 'recommended.', 'Shoot 9:16.'));
  }
  if ((c.languages || []).includes('ar') && !c.rtlSafeZone) {
    out.push(flag('creative', 'warn', 'Arabic ads need the right-to-left '
      + 'safe zone.', 'Check the Arabic safe-zone file.'));
  }
  return out;
}

export function tiktokLead(b) {
  const l = b.lead;
  if (!l) return [];
  const out = [];
  if (!l.privacyPolicy) {
    out.push(flag('lead form', 'error', 'A lead ad needs a privacy '
      + 'policy link.', 'Add the policy URL.'));
  }
  if ((l.fields || []).some((f) => SENSITIVE.includes(f))) {
    out.push(flag('lead form', 'error', 'The form asks for sensitive '
      + 'data.', 'Ask name and phone only.'));
  }
  if (!l.replyOwner) {
    out.push(flag('lead form', 'error', 'No named person answers leads.',
      'Name the client staff who reply inside 5 minutes.'));
  }
  return out;
}
