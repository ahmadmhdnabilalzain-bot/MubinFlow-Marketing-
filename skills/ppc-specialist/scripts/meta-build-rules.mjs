// Rules for check-meta-build.mjs. Each returns a list of flags:
// { setting, severity: 'error' | 'warn', reason, fix }.
import { flag, permitFlags } from './platform-flag.mjs';

const FITS = {
  whatsapp: ['Leads', 'Engagement', 'Sales'],
  booking_link: ['Leads', 'Sales', 'Traffic'],
  website: ['Sales', 'Leads', 'Traffic'],
  instagram_profile: ['Traffic', 'Engagement'],
  call: ['Leads'],
  instant_form: ['Leads'],
};
const SPECIAL = ['employment', 'credit', 'finance', 'housing'];

export function sectorFlags(b) {
  const out = [...permitFlags(b)];
  const cat = String(b.specialCategory || 'NONE').toUpperCase();
  if ((b.client || {}).sector === 'property' && cat !== 'HOUSING') {
    out.push(flag('special ad category', 'error',
      'A property advert must be declared in the housing category.',
      'Set the housing special ad category, then rebuild the audience.'));
  }
  if (SPECIAL.includes(b.offerType) && cat === 'NONE') {
    out.push(flag('special ad category', 'error',
      `A ${b.offerType} offer must be declared with its category.`,
      'Set the special ad category, then rebuild the audience.'));
  }
  if (cat !== 'NONE' && (b.audience || {}).lookalike) {
    out.push(flag('special ad category', 'error',
      'Lookalike audiences are removed under a special ad category.',
      'Drop the lookalike; use the broad audience Meta allows.'));
  }
  return out;
}

export function destinationFlags(b) {
  const ok = FITS[b.destination];
  if (!ok) {
    return [flag('destination', 'error', 'Destination is missing or '
      + 'unknown.', 'Use the one chosen at intake.')];
  }
  if (ok.includes(b.objective)) return [];
  return [flag('objective', 'error',
    `${b.objective} does not fit a ${b.destination} destination.`,
    `Use ${ok.join(' or ')}, with the matching performance goal.`)];
}

export function trackingFlags(b) {
  const t = b.tracking || {};
  const out = [];
  const site = ['website', 'booking_link'].includes(b.destination);
  if (site && ['Sales', 'Leads'].includes(b.objective)
    && !(t.pixel && t.capi)) {
    out.push(flag('tracking', 'error',
      'A website outcome goal needs the pixel and Conversions API.',
      'Install both, de-duplicate, and test the event before launch.'));
  }
  if (site && !t.utm) {
    out.push(flag('url parameters', 'warn',
      'No UTM parameters: site analytics cannot tell this campaign.',
      'Add the naming-convention parameters to every ad link.'));
  }
  if (!t.attribution) {
    out.push(flag('attribution', 'warn',
      'No attribution setting is written in the build.',
      'Record the window and keep it for judging results.'));
  }
  return out;
}

function sizeFlags(b) {
  const a = b.audience || {};
  const out = [];
  const spend = (b.budget || {}).daily;
  const cpm = (b.assumptions || {}).cpm;
  if (spend && cpm && a.estimatedSize) {
    const need = Math.round(((spend * 7 * 1000) / cpm / 3) * 2);
    if (a.estimatedSize < need) {
      out.push(flag('audience size', 'error',
        `${a.estimatedSize} people is under the ${need} this budget needs `
        + 'to stay below 3 views a week per person.',
        'Widen location, age or interests, or cut the budget.'));
    }
  }
  return out;
}

export function audienceFlags(b) {
  const a = b.audience || {};
  const out = sizeFlags(b);
  const span = (a.ageMax || 65) - (a.ageMin || 18);
  const one = (a.genders || ['all']).length === 1
    && a.genders[0] !== 'all';
  if (!a.narrowReason && (span < 20 || one) && a.type === 'original') {
    out.push(flag('age and gender', 'warn',
      'Age or gender is narrowed with no stated reason; narrowing '
      + 'usually costs more than it saves.',
      'Open both, or write the evidence that justifies the limit.'));
  }
  if (b.campaignType === 'acquisition' && !a.excludesCustomers) {
    const list = ((b.client || {}).customerListSize || 0) > 0;
    out.push(flag('exclusions', list ? 'error' : 'warn',
      'An acquisition campaign does not exclude existing customers.',
      list ? 'Exclude the consented customer list and recent bookers.'
        : 'Exclude past converters and engagers; ask for a list.'));
  }
  if (b.campaignType === 'retargeting' && a.type === 'advantage_plus') {
    out.push(flag('audience', 'warn',
      'Meta does not recommend Advantage+ audience for retargeting.',
      'Use the original audience with the warm lists.'));
  }
  return out;
}

export function locationFlags(b) {
  const r = (b.location || {}).radiusKm;
  const c = (b.client || {}).catchmentKm;
  if (r == null) return [];
  if (r < 1) {
    return [flag('location', 'error', 'The smallest radius is 1 km.',
      'Set 1 km or more, or choose the neighbourhood by name.')];
  }
  if (c && r < c) {
    return [flag('location', 'error',
      `A ${r} km radius excludes part of the ${c} km catchment.`,
      `Set about ${c} km, or cover the districts by name.`)];
  }
  if (c && r > c * 3) {
    return [flag('location', 'warn',
      `A ${r} km radius is over three times the ${c} km catchment.`,
      'Tighten it, or split the districts that matter.')];
  }
  return [];
}

const NEEDS = { reels: '9:16', stories: '9:16', feed: '4:5' };

export function placementFlags(b) {
  const p = b.placements || {};
  const out = [];
  const lead = ['Leads', 'Sales'].includes(b.objective);
  if (p.mode === 'manual' && lead) {
    out.push(flag('placements', 'warn',
      'Leads and Sales ad sets default to Advantage+ placements.',
      'Use asset customisation per placement, not a manual list.'));
  }
  if (p.mode === 'manual') {
    const have = p.ratios || [];
    for (const name of p.list || []) {
      const need = NEEDS[name];
      if (need && !have.includes(need)) {
        out.push(flag('placements', 'error',
          `${name} is chosen but no ${need} asset exists.`,
          `Add a ${need} version or remove ${name}.`));
      }
    }
  }
  return out;
}

export function creativeFlags(b) {
  const c = b.creative || {};
  const out = [];
  if ((c.variants || 0) < 3) {
    out.push(flag('creative variants', 'warn',
      `${c.variants || 0} creative variants leave nothing to learn from.`,
      'Run at least three different concepts, not recolours.'));
  }
  const langs = c.languages || [];
  const bi = ((b.audience || {}).languages || []).length > 1;
  if (bi && langs.length < 2) {
    out.push(flag('creative language', 'warn',
      'The audience is bilingual but the ads are in one language.',
      'Write Arabic and English as separate ads.'));
  }
  return out;
}
