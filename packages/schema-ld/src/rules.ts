// Required and recommended properties per type, written from how the
// search engines describe each rich result. "oneOf" means at least one
// of the listed properties must be present.
export type Rule = {
  required: string[];
  recommended: string[];
  oneOf?: string[];
};

const ORG = ["name", "url", "logo", "sameAs", "address", "telephone"];

export const RULES: Record<string, Rule> = {
  Organization: { required: ["name"], recommended: ORG.slice(1) },
  LocalBusiness: {
    required: ["name", "address"],
    recommended: ["telephone", "openingHoursSpecification", "geo", "url",
      "image", "priceRange"],
  },
  Product: {
    required: ["name"], oneOf: ["offers", "review", "aggregateRating"],
    recommended: ["image", "description", "sku", "brand"],
  },
  Offer: {
    required: ["price", "priceCurrency"],
    recommended: ["availability", "url", "priceValidUntil", "itemCondition"],
  },
  Service: {
    required: ["name"], recommended: ["description", "url"],
  },
  FAQPage: { required: ["mainEntity"], recommended: [] },
  Question: { required: ["name", "acceptedAnswer"], recommended: [] },
  Answer: { required: ["text"], recommended: [] },
  Article: {
    required: [],
    recommended: ["headline", "image", "datePublished", "dateModified",
      "author"],
  },
  Event: {
    required: ["name", "startDate", "location"],
    recommended: ["endDate", "description", "image", "offers",
      "eventStatus", "organizer"],
  },
  BreadcrumbList: { required: ["itemListElement"], recommended: [] },
  ListItem: { required: ["position", "name"], recommended: [] },
  PostalAddress: {
    required: ["addressCountry"],
    recommended: ["addressLocality", "addressRegion", "streetAddress"],
  },
  OpeningHoursSpecification: {
    required: ["dayOfWeek", "opens", "closes"], recommended: [],
  },
};

// Business subtypes are checked as LocalBusiness.
export const BUSINESS_TYPES = new Set([
  "LocalBusiness", "Restaurant", "Dentist", "BeautySalon",
  "RealEstateAgent", "LegalService", "Store", "AutoRepair",
]);
export const ARTICLE_TYPES = new Set([
  "Article", "NewsArticle", "BlogPosting",
]);

export function ruleFor(type: string): Rule | undefined {
  if (BUSINESS_TYPES.has(type)) return RULES["LocalBusiness"];
  if (ARTICLE_TYPES.has(type)) return RULES["Article"];
  return RULES[type];
}
