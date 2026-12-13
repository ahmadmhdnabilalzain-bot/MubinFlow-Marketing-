// Google Ads rules for check-platform-build.mjs [S4253][S4255][S4256].
import { flag } from './platform-flag.mjs';

export function googleBid(b) {
  const g = b.google || {};
  const out = [];
  const smart = ['max_conversions', 'target_cpa', 'max_value',
    'target_roas'].includes(g.bid);
  if (g.matchTypes && g.matchTypes.includes('broad') && !smart) {
    out.push(flag('match types', 'error', 'Broad match needs Smart '
      + 'Bidding.', 'Use a conversion bid or drop broad match.'));
  }
  if (g.bid === 'target_cpa' && g.conv30 < 30) {
    out.push(flag('bid', 'warn', `Only ${g.conv30} conversions in 30 `
      + 'days; judge a Target CPA over at least 30.',
    'Stay on Maximise conversions.'));
  }
  if (g.bid === 'target_roas' && g.type === 'search' && g.conv30 < 15) {
    out.push(flag('bid', 'error', 'Target ROAS on Search needs 15 '
      + 'conversions in 30 days.', 'Use Maximise conversion value.'));
  }
  if (g.bid === 'target_roas' && g.type === 'demand_gen'
    && g.conv35 < 50) {
    out.push(flag('bid', 'error', 'Demand Gen Target ROAS needs 50 '
      + 'conversions in 35 days.', 'Use Maximise conversion value.'));
  }
  if (g.bid === 'target_roas' && !g.valuesTrusted) {
    out.push(flag('bid', 'error', 'Target ROAS needs trusted values.',
      'Set values from break-even first.'));
  }
  return out;
}

export function googleBudget(b) {
  const { daily, targetCpa } = b.budget || {};
  const g = b.google || {};
  const out = [];
  if (daily && targetCpa && daily < 10 * targetCpa) {
    out.push(flag('budget', 'warn', `Daily ${daily} is under 10 times `
      + `the CPA ${targetCpa}.`, `Raise to ${10 * targetCpa}.`));
  }
  if (g.searchPartners && (b.budget || {}).monthly < 3000) {
    out.push(flag('network', 'warn', 'Search partners on under AED '
      + '3,000 a month.', 'Turn them off and test later.'));
  }
  return out;
}

export function googleConversions(b) {
  const c = b.conversions || {};
  const out = [];
  if (c.primaryCount === 0) {
    out.push(flag('conversions', 'error', 'No primary conversion '
      + 'action.', 'Mark the deepest outcome primary.'));
  }
  if (c.duplicatePrimary) {
    out.push(flag('conversions', 'error', 'Two primary actions count '
      + 'one outcome.', 'Make one secondary.'));
  }
  if (c.enhanced && c.analyticsImported) {
    out.push(flag('conversions', 'error', 'Analytics-imported goals do '
      + 'not support enhanced conversions.', 'Create a Google Ads action.'));
  }
  if (c.enhanced === false) {
    out.push(flag('conversions', 'warn', 'Enhanced conversions are off.',
      'Turn them on with one method.'));
  }
  if (c.offline && !c.gclid) {
    out.push(flag('conversions', 'error', 'Offline import without GCLID.',
      'Send the GCLID with each lead.'));
  }
  if (c.offline && c.route === 'ads_api') {
    out.push(flag('conversions', 'warn', 'Offline import moved to the '
      + 'Data Manager API.', 'Use Data Manager for uploads.'));
  }
  return out;
}

export function googleSearch(b) {
  if (!b.search) return [];
  const s = b.search;
  const out = [];
  if ((s.matchTypes || []).includes('broad') && !s.negatives) {
    out.push(flag('negatives', 'error', 'Broad match with no negative '
      + 'list.', 'Attach a shared negative list.'));
  }
  const heads = s.headlines || [];
  const descs = s.descriptions || [];
  if (heads.length < 3 || heads.length > 15) {
    out.push(flag('ads', 'error', 'An RSA needs 3 to 15 headlines.',
      'Write 8 or more different headlines.'));
  }
  if (heads.some((h) => h.length > 30)
    || descs.some((d) => d.length > 90)) {
    out.push(flag('ads', 'error', 'A headline passes 30 or a '
      + 'description 90 characters.', 'Shorten the text.'));
  }
  if (descs.length < 2 || descs.length > 4) {
    out.push(flag('ads', 'error', 'An RSA needs 2 to 4 descriptions.',
      'Write 3 descriptions.'));
  }
  if (s.adsPerGroup != null && s.adsPerGroup < 2) {
    out.push(flag('ads', 'warn', 'One RSA per ad group.',
      'Add a second ad at a different angle.'));
  }
  return out;
}

export function googlePmax(b) {
  const p = b.pmax;
  if (!p) return [];
  const out = [];
  const h = p.headlines || [];
  if (h.length < 3 || h.length > 15 || (p.longHeadlines || []).length < 1
    || (p.descriptions || []).length < 2) {
    out.push(flag('asset group', 'error', 'Text assets are outside the '
      + 'limits (3-15, 1-5, 2-5).', 'Fill each text slot.'));
  }
  if ((p.businessName || '').length > 25) {
    out.push(flag('asset group', 'error', 'Business name over 25.',
      'Use the verified short name.'));
  }
  if ((p.images || 0) < 1) {
    out.push(flag('asset group', 'error', 'No landscape or square '
      + 'image.', 'Add images at 1.91:1 and 1:1.'));
  } else if (p.images < 4) {
    out.push(flag('asset group', 'warn', 'Under 4 images.',
      'Add up to 4 or more.'));
  }
  if (p.hasBrandSearch && !p.brandExclusion) {
    out.push(flag('brand', 'warn', 'No brand exclusion beside a brand '
      + 'Search campaign.', 'Add brand exclusions.'));
  }
  return out;
}

export function googleRegulated(b) {
  const reg = (b.client || {}).sector === 'clinic';
  const p = b.pmax || {};
  const out = [];
  if (reg && (p.urlExpansion || p.textCustomisation)) {
    out.push(flag('regulated', 'warn', 'URL expansion or text '
      + 'customisation on a clinic.', 'Turn both off.'));
  }
  if ((b.lists || {}).customerMatch && !b.lists.consented) {
    out.push(flag('audience', 'error', 'A customer list without '
      + 'consent.', 'Use a consented list only.'));
  }
  return out;
}
