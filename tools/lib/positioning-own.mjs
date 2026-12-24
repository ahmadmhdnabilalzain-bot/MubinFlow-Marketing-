// Our own brand's and Insurance Brokers' positioning (LEDGER 4zd, 4zf):
// who buys, what they use today, what it costs and why we are stronger,
// filed from the owner's rules. Nothing here is made up: a new line
// needs the owner's word or a page read.
const SOURCE = 'owner, LEDGER 4zd/4zf';
const own = (...says) => says.map((say) => ({ say, source: SOURCE }));

const BRAND = {
  buyer: { who: 'The owner or manager of a UAE business in a sector we '
    + 'build for', decides: 'The owner or the manager',
  wants: 'Everything their trade needs covered, with less documentation '
    + 'and manual work', source: SOURCE },
  today: own('Different systems for different parts of the same work'),
  cost: own('Documentation and manual work that eat the team\'s time'),
  difference: own('A complete solution built for one sector, instead of '
    + 'separate modules to join up',
  'We study the sector\'s requirements first, so one system covers them '
    + 'and there are no different systems to keep',
  'Less documentation and manual work, because more is automated'),
  proof: [],
  notYet: own('Name no rival, and never say the only or the first'),
};

const BROKERS = {
  buyer: { who: 'The owner or manager of a UAE insurance brokerage',
    decides: 'The owner or the manager', wants: 'To run the whole '
      + 'brokerage with less paperwork and less manual work',
    source: SOURCE },
  today: own('Many brokerages run a separate quotation system, a CRM and '
    + 'an ERP that are not linked',
  'Their clients usually have no app: only the company has a system'),
  cost: own('Paperwork and manual work to carry the same work between '
    + 'systems that are not linked'),
  difference: own('One complete system built for insurance brokers, '
    + 'instead of a separate quotation system, CRM and ERP that are not '
    + 'linked',
  'The brokerage\'s customers get their own separate app, unlike today '
    + 'when only the company has a system: individuals with their family, '
    + 'companies with their fleet',
  'Quotations, CRM, finance and HR in one system with different access',
  'Less paperwork and less manual work, because more of it is automated'),
  access: own('One system with different access for the brokerage\'s own '
    + 'people'),
  proof: [],
  notYet: own('The customer app is not on an app store',
    'Say many brokerages, never a number and never a named rival'),
};

// MubinFlow - Marketing is not sold by a demo: a company of any sector
// uses it directly (LEDGER 4zg)
const SOLD = 'owner, LEDGER 4zg';
const sold = (...says) => says.map((say) => ({ say, source: SOLD }));

const MARKETING = {
  buyer: { who: 'A UAE company of any sector that would otherwise need a '
    + 'full marketing team', decides: 'The owner or the manager',
  wants: 'Its marketing done without building a full team', source: SOLD },
  today: sold('A company\'s marketing needs a full team of its own'),
  cost: sold('A full marketing team to build and keep'),
  difference: sold('One marketing manager is enough, instead of a full '
    + 'marketing team in the company',
  'A company of any sector uses it directly'),
  proof: [],
  notYet: sold('Say the need for a team, never a promise about anyone\'s job',
    'Never sell it by a demo: a company opens it and uses it'),
};

// MubinFlow - Projects, in our own words from the owner's product
// specification (docs/briefs/site-v3-client/projects.md, LEDGER 5bi);
// booked as a walkthrough, never priced on the page (4yb)
const SPEC = 'owner, LEDGER 5bi';
const spec = (...says) => says.map((say) => ({ say, source: SPEC }));

const PROJECTS = {
  buyer: { who: 'A UAE developer or consultant running a building '
    + 'project, with the main contractor on the same record',
  decides: 'The developer or the consultant',
  wants: 'The whole project in one live record, from design to handover',
  source: SPEC },
  today: spec('Drawings, approvals, site, quality, people and money are '
    + 'kept apart from one another'),
  cost: spec('Each party works from its own copy of the same project'),
  difference: spec('One live record of the whole project, instead of '
    + 'drawings, approvals, site, quality, people and money kept apart',
  'Each party sees its own view of the same record, not its own copy',
  'What was specified is set against what was submitted, clause by '
    + 'clause',
  'Every decision has a clock and is held by one company',
  'Every screen in English and Arabic'),
  proof: [],
  notYet: spec('No compliance, certification or regulator acceptance is '
    + 'claimed', 'The specification\'s example names and figures are '
    + 'never shown as real'),
};

export const OWN_POSITIONING = { brand: BRAND,
  'Insurance Brokers': BROKERS, Marketing: MARKETING, Projects: PROJECTS };
