// What the order already studies, handed to the strategist before the
// strategy (LEDGER 5cm): the category's local rivals, the sector's
// playbook, the UAE calendar and the client's own past results. All are
// read from filed pages: no model call and no person. A study that does
// not exist for this order is named in `missing`, never invented.
import fs from 'node:fs';

const read = (rel) => fs.readFileSync(new URL(`../../${rel}`,
  import.meta.url), 'utf8');
const B2B = 'b2b-professional-services';

// study sector (org/floor-guidelines.json) -> [playbook, rivals category]
export const SECTOR_STUDIES = {
  automotive: ['automotive', 'automotive'],
  'beauty-salons': ['beauty-spa-fitness', 'beauty-and-salons'],
  construction: [B2B],
  consultancy: [B2B, 'professional-services'],
  consumer: ['retail-and-online-stores'],
  education: ['education-training', 'education-and-training'],
  events: ['events-entertainment'],
  'fashion-jewellery': ['retail-and-online-stores', 'fashion-and-retail'],
  finance: ['financial-services'],
  'fitness-wellness': ['beauty-spa-fitness', 'fitness-and-wellness'],
  'food-drink': ['food-and-delivery', 'restaurants-and-cafes'],
  hardware: ['technology-and-software'],
  health: ['healthcare-aesthetics', 'clinics-and-dental'],
  'home-services': ['home-services'],
  'hotels-hospitality': ['hospitality-tourism', 'hotels-and-hospitality'],
  industrial: [B2B],
  'interiors-architecture': ['home-services'],
  law: [B2B, 'legal-services'],
  logistics: [B2B],
  property: ['real-estate', 'real-estate'],
  software: ['technology-and-software'],
  'travel-tourism': ['hospitality-tourism'],
};

function rivalsOf(category) {
  const all = JSON.parse(read('org/category-rivals.json')).categories
    .filter((c) => c.category === category);
  const one = all.find((c) => c.emirate === 'dubai') ?? all[0];
  return one && { category, market: 'Dubai',
    accounts: one.accounts.map((a) => a.speciality), study: one.study };
}

/** { studies, calendar, missing } for one order's brief. `own` is what
 * the client's earlier posts earned, when there are any. */
export function researchFor(brief, own) {
  const [playbook, category] = SECTOR_STUDIES[brief.sector] ?? [];
  const rivals = category && rivalsOf(category);
  const studies = {
    ...(rivals ? { rivals } : {}),
    ...(playbook
      ? { sector: read(`skills/industry-playbooks/${playbook}.md`) } : {}),
    ...(own ? { ownResults: own } : {}),
  };
  const missing = [
    ...(rivals ? [] : ['local rivals: no study for this category']),
    ...(playbook ? [] : ['sector page: none for this sector']),
    ...(own ? [] : ["the client's earlier post results: none read"]),
    "the client's own site and posts: not read on a social order",
  ];
  const calendar = ['fixed', 'moving'].map((n) =>
    read(`skills/uae-market/calendar-${n}.md`)).join('\n');
  return { studies, calendar, missing };
}
