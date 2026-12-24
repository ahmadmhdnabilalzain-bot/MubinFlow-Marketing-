// LEDGER 4nr: lines the pack scan lets through, each with its reason.
// A listed file whose rule no longer hits fails the stale check.
export const WHY = {
  client: "a client's own price, budget or revenue, not our plan",
  vendor: "a vendor's or platform's fee, not our plan",
  rival: "a rival's or portal's offer, stated as theirs",
  report: "a report read month to month, not a plan of ours",
  contract: "generated from packages/contract; change it there, then "
    + 'regenerate: the fee model enum still lists retainer',
};
export const ALLOW = {
  'skills/document-shapes/proposal.json': ['contract', ['retainer']],
  'skills/community-manager/library/j5/code-and-report-comments.md':
    ['report', ['month-to-month']],
  'skills/copywriter/examples/bayan-website-copy.md':
    ['client', ['a-month-fee', 'fee-a-month', 'monthly-offer']],
  'skills/costing-analyst/library/m5/saas-seats-and-quotas.md':
    ['vendor', ['monthly-offer']],
  'skills/crm-email-specialist/library/g6/wire-baraka-studio-leads.md':
    ['vendor', ['monthly-offer']],
  'skills/crm-email-specialist/playbooks/dm-funnels.md':
    ['client', ['a-month-fee']],
  'skills/cro-specialist/library/f5/page-craft-lamsa-fitness.md':
    ['client', ['a-month-fee', 'monthly-offer']],
  'skills/cro-specialist/library/f5/pricing-page-tests.md':
    ['client', ['monthly-offer']],
  'skills/ecommerce/product-feeds.md':
    ['vendor', ['monthly-offer']],
  'skills/ecommerce/sources.md':
    ['vendor', ['monthly-offer']],
  'skills/ecommerce/store-platforms.md':
    ['vendor', ['fee-a-month', 'monthly-offer']],
  'skills/graphic-designer/frameworks/callouts-comparisons.md':
    ['client', ['monthly-offer']],
  'skills/industry-playbooks/beauty-spa-fitness.md':
    ['client', ['monthly-offer']],
  'skills/industry-playbooks/lead-platforms-car.md':
    ['rival', ['fee-a-month']],
  'skills/industry-playbooks/luxury.md':
    ['client', ['fee-a-month']],
  'skills/industry-playbooks/technology-and-software.md':
    ['client', ['fee-a-month']],
  'skills/managing-director/library/g12/banking-and-credit.md':
    ['vendor', ['monthly-offer']],
  'skills/marketing-strategist/frameworks/growth-models.md':
    ['report', ['month-to-month']],
  'skills/marketing-strategist/frameworks/test-and-learn.md':
    ['client', ['a-month-fee']],
  'skills/performance-lead/library/g1/bigquery-ad-data.md':
    ['vendor', ['monthly-offer']],
  'skills/performance-lead/library/m14/mmm-in-practice.md':
    ['vendor', ['monthly-offer']],
  'skills/ppc-specialist/library/m17/example-noor-scorecard.md':
    ['client', ['fee-a-month']],
  'skills/social-media-manager/examples/content-calendar-rimal.md':
    ['client', ['fee-a-month']],
  'skills/taste/library/sector-bars/tech-ai-saas.md':
    ['rival', ['monthly-offer']],
  'skills/taste/library/websites/kriss-ai.md':
    ['rival', ['monthly-offer']],
  'skills/taste/library/websites/xql-group.md':
    ['rival', ['monthly-offer']],
  'skills/web-developer/frameworks/gulf-commerce.md':
    ['vendor', ['monthly-offer']],
};
