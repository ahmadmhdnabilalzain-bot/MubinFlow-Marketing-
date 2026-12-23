import type { OpeningHoursSpecification, PostalAddress } from "schema-dts";
import { clean, pick, type Lang, type Localised } from "./text.ts";

export const EMIRATES = [
  "Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain",
  "Ras Al Khaimah", "Fujairah",
] as const;
export type Emirate = (typeof EMIRATES)[number];

export type UaeAddress = {
  street?: Localised;
  locality?: Localised; // area, such as Business Bay
  emirate: Emirate;
  postalCode?: string; // the UAE has no postcode system; often omitted
};

export const DAYS = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
  "Sunday",
] as const;
export type Day = (typeof DAYS)[number];

export type HoursBlock = { days: Day[]; opens: string; closes: string };

export function address(a: UaeAddress, lang: Lang): PostalAddress {
  return clean({
    "@type": "PostalAddress",
    streetAddress: pick(a.street, lang),
    addressLocality: pick(a.locality, lang) ?? a.emirate,
    addressRegion: a.emirate,
    postalCode: a.postalCode,
    addressCountry: "AE",
  }) as PostalAddress;
}

export function hours(blocks: HoursBlock[]): OpeningHoursSpecification[] {
  return blocks.map((b) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: b.days,
    opens: b.opens,
    closes: b.closes,
  })) as OpeningHoursSpecification[];
}
