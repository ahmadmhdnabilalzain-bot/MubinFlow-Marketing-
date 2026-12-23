import type {
  Article, BreadcrumbList, Event, FAQPage, LocalBusiness, Offer,
  Organization, Product, Service, Thing, WithContext,
} from "schema-dts";
import { address, hours, type HoursBlock, type UaeAddress } from "./place.ts";
import { clean, inLanguage, pick, type Lang, type Localised } from "./text.ts";

type Base = { lang?: Lang };
// WithContext also admits a string form; the builders never return it.
type Doc<T extends Thing> = Exclude<WithContext<T>, string>;
const CTX = "https://schema.org" as const;

export type OrganizationInput = Base & {
  name: Localised; url: string; logo?: string; sameAs?: string[];
  telephone?: string; email?: string; address?: UaeAddress;
  description?: Localised;
};

export function organization(i: OrganizationInput): Doc<Organization> {
  const lang = i.lang ?? "en";
  return clean({
    "@context": CTX, "@type": "Organization",
    name: pick(i.name, lang), url: i.url, logo: i.logo, sameAs: i.sameAs,
    telephone: i.telephone, email: i.email,
    description: pick(i.description, lang),
    address: i.address ? address(i.address, lang) : undefined,
  }) as Doc<Organization>;
}

export type LocalBusinessInput = OrganizationInput & {
  kind?: "LocalBusiness" | "Restaurant" | "Dentist" | "BeautySalon" |
    "RealEstateAgent" | "LegalService" | "Store" | "AutoRepair";
  address: UaeAddress; hours?: HoursBlock[];
  geo?: { lat: number; lng: number }; image?: string[];
  priceRange?: string; areaServed?: Localised[];
};

export function localBusiness(
  i: LocalBusinessInput,
): Doc<LocalBusiness> {
  const lang = i.lang ?? "en";
  const geo = i.geo && {
    "@type": "GeoCoordinates", latitude: i.geo.lat, longitude: i.geo.lng,
  };
  return clean({
    ...organization(i), "@type": i.kind ?? "LocalBusiness",
    address: address(i.address, lang),
    openingHoursSpecification: i.hours ? hours(i.hours) : undefined,
    geo, image: i.image, priceRange: i.priceRange,
    areaServed: i.areaServed?.map((a) => pick(a, lang)),
  }) as unknown as Doc<LocalBusiness>;
}

export type OfferInput = Base & {
  price: number | string; currency?: string; url?: string;
  availability?: "InStock" | "OutOfStock" | "PreOrder" | "SoldOut";
  validUntil?: string; condition?: "New" | "Used" | "Refurbished";
};

export function offer(i: OfferInput): Offer {
  return clean({
    "@type": "Offer", price: String(i.price),
    priceCurrency: i.currency ?? "AED", url: i.url,
    availability: i.availability && `${CTX}/${i.availability}`,
    priceValidUntil: i.validUntil,
    itemCondition: i.condition && `${CTX}/${i.condition}Condition`,
  }) as Offer;
}

export type ProductInput = Base & {
  name: Localised; description?: Localised; image?: string[]; sku?: string;
  brand?: string; offers?: OfferInput | OfferInput[]; url?: string;
};

export function product(i: ProductInput): Doc<Product> {
  const lang = i.lang ?? "en";
  const offers = i.offers === undefined ? undefined :
    ([] as OfferInput[]).concat(i.offers).map(offer);
  return clean({
    "@context": CTX, "@type": "Product", name: pick(i.name, lang),
    description: pick(i.description, lang), image: i.image, sku: i.sku,
    url: i.url, brand: i.brand && { "@type": "Brand", name: i.brand },
    offers: offers && (offers.length === 1 ? offers[0] : offers),
  }) as Doc<Product>;
}

export type ServiceInput = Base & {
  name: Localised; description?: Localised; url?: string;
};

export function service(i: ServiceInput): Doc<Service> {
  const lang = i.lang ?? "en";
  return clean({
    "@context": CTX, "@type": "Service", name: pick(i.name, lang),
    description: pick(i.description, lang), url: i.url,
    inLanguage: inLanguage(lang),
  }) as unknown as Doc<Service>;
}

export type FaqInput = Base & { items: { q: Localised; a: Localised }[] };

export function faqPage(i: FaqInput): Doc<FAQPage> {
  const lang = i.lang ?? "en";
  return {
    "@context": CTX, "@type": "FAQPage",
    mainEntity: i.items.map((x) => ({
      "@type": "Question", name: pick(x.q, lang),
      acceptedAnswer: { "@type": "Answer", text: pick(x.a, lang) },
    })),
  } as unknown as Doc<FAQPage>;
}

export type ArticleInput = Base & {
  headline: Localised; url?: string; image?: string[];
  datePublished: string; dateModified?: string; author: string;
  authorUrl?: string; publisher?: string; description?: Localised;
};

export function article(i: ArticleInput): Doc<Article> {
  const lang = i.lang ?? "en";
  return clean({
    "@context": CTX, "@type": "Article", headline: pick(i.headline, lang),
    description: pick(i.description, lang), image: i.image,
    datePublished: i.datePublished, dateModified: i.dateModified,
    inLanguage: inLanguage(lang), mainEntityOfPage: i.url,
    author: { "@type": "Person", name: i.author, url: i.authorUrl },
    publisher: i.publisher && { "@type": "Organization", name: i.publisher },
  }) as unknown as Doc<Article>;
}

export type EventInput = Base & {
  name: Localised; startDate: string; endDate?: string;
  venue: Localised; address: UaeAddress; description?: Localised;
  image?: string[]; online?: boolean; organizer?: string;
  status?: "Scheduled" | "Cancelled" | "Postponed" | "Rescheduled";
  offers?: OfferInput;
};

export function event(i: EventInput): Doc<Event> {
  const lang = i.lang ?? "en";
  return clean({
    "@context": CTX, "@type": "Event", name: pick(i.name, lang),
    description: pick(i.description, lang), startDate: i.startDate,
    endDate: i.endDate, image: i.image,
    eventStatus: `${CTX}/Event${i.status ?? "Scheduled"}`,
    eventAttendanceMode:
      `${CTX}/${i.online ? "Online" : "Offline"}EventAttendanceMode`,
    location: { "@type": "Place", name: pick(i.venue, lang),
      address: address(i.address, lang) },
    organizer: i.organizer && { "@type": "Organization", name: i.organizer },
    offers: i.offers && offer(i.offers),
  }) as unknown as Doc<Event>;
}

export type Crumb = { name: Localised; url?: string };

export function breadcrumbs(
  crumbs: Crumb[], lang: Lang = "en",
): Doc<BreadcrumbList> {
  return {
    "@context": CTX, "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, n) => clean({
      "@type": "ListItem", position: n + 1, name: pick(c.name, lang),
      item: c.url,
    })),
  } as unknown as Doc<BreadcrumbList>;
}

// Several nodes in one script block.
export function graph(...nodes: object[]) {
  return {
    "@context": CTX,
    "@graph": nodes.map((n) => {
      const { "@context": _c, ...rest } = n as Record<string, unknown>;
      return rest;
    }),
  };
}
