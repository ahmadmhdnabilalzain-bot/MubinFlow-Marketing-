// A client's own filed facts (place, hours, the service they take
// bookings for, their shop's products) as schema.org nodes. Only what
// was filed is said. A filed field that is empty or wrong is named by
// `factFaults`, and no node is built from facts that have faults.
import {
  localBusiness, product, service,
} from "./builders.ts";
import { DAYS, EMIRATES, type Day, type HoursBlock } from "./place.ts";

export type Words = { en: string; ar: string };
export type Window = { from: string; to: string };
export type FiledPlace = {
  emirate: string; area?: Words; street?: Words; phone?: string;
  /** Day of the week ("0" is Sunday) to the windows open that day. */
  open?: Record<string, Window[]>;
};
export type FiledProduct = {
  id: string; name: Words; priceFils: number; stock: number;
};
export type BusinessFacts = {
  place?: FiledPlace; service?: Words; products?: FiledProduct[];
};

const slug = (e: string) => e.toLowerCase().replace(/ /g, "-");
const emirateOf = (s: string) => EMIRATES.find((e) => slug(e) === s);
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE = /^\+971[\d ]{7,12}$/;

const bothFaults = (at: string, w: Words | undefined) => (w === undefined
  ? [] : (["en", "ar"] as const).filter((l) => !w[l]?.trim())
    .map((l) => `${at}: the ${l} words are empty`));

function placeFaults(p: FiledPlace): string[] {
  const out = [...bothFaults("place.area", p.area),
    ...bothFaults("place.street", p.street)];
  if (!emirateOf(p.emirate)) out.push("place.emirate: not an emirate");
  if (p.phone !== undefined && !PHONE.test(p.phone)) {
    out.push("place.phone: write the number with +971");
  }
  for (const [day, windows] of Object.entries(p.open ?? {})) {
    if (!/^[0-6]$/.test(day) || windows.length === 0) {
      out.push(`place.open.${day}: not a day with hours`);
    }
    for (const w of windows) {
      if (!CLOCK.test(w.from) || !CLOCK.test(w.to) || w.from >= w.to) {
        out.push(`place.open.${day}: hours "${w.from}" to "${w.to}"`);
      }
    }
  }
  return out;
}

function productFaults(p: FiledProduct, i: number): string[] {
  const at = `products[${i}]`;
  const out = bothFaults(`${at}.name`, p.name);
  if (!p.name) out.push(`${at}.name: missing`);
  if (!p.id) out.push(`${at}.id: empty`);
  if (!(Number.isInteger(p.priceFils) && p.priceFils > 0)) {
    out.push(`${at}.price: not a price`);
  }
  if (!(Number.isInteger(p.stock) && p.stock >= 0)) {
    out.push(`${at}.stock: not a count`);
  }
  return out;
}

export const factFaults = (f: BusinessFacts): string[] => [
  ...(f.place ? placeFaults(f.place) : []),
  ...bothFaults("service", f.service),
  ...(f.products ?? []).flatMap(productFaults)];

/** Days that keep the same window share one block. */
export function hourBlocks(open: Record<string, Window[]>): HoursBlock[] {
  const by = new Map<string, Day[]>();
  // DAYS starts on Monday; the filed key "0" is Sunday
  DAYS.forEach((day, i) => {
    for (const w of open[String((i + 1) % 7)] ?? []) {
      const key = `${w.from}-${w.to}`;
      by.set(key, [...(by.get(key) ?? []), day]);
    }
  });
  return [...by].map(([key, days]) => {
    const [opens, closes] = key.split("-") as [string, string];
    return { days, opens, closes };
  });
}

type At = { lang: "en" | "ar"; base: string };
type Node = Record<string, unknown>;
const named = (n: object, id: string): Node => {
  const { "@context": _c, ...rest } = n as Node;
  return { "@id": id, ...rest };
};

/** `base` is the business's address, "" when it has none yet. */
export function businessNode(name: string, p: FiledPlace, at: At,
  url?: string): Node {
  const n = localBusiness({ lang: at.lang, name, url: url ?? "",
    ...(p.phone ? { telephone: p.phone } : {}),
    address: { emirate: emirateOf(p.emirate)!,
      ...(p.area ? { locality: p.area } : {}),
      ...(p.street ? { street: p.street } : {}) },
    ...(p.open ? { hours: hourBlocks(p.open) } : {}) });
  return named(n, `${at.base}#business`);
}

/** `providerId` is the node that offers it. */
export function serviceNode(name: Words, description: string, at: At,
  providerId: string): Node {
  const n = service({ lang: at.lang, name, description });
  return { ...named(n, `${at.base}#booked-service`),
    provider: { "@id": providerId } };
}

export function productNode(p: FiledProduct, at: At,
  brand: string): Node {
  const aed = p.priceFils % 100 === 0 ? String(p.priceFils / 100)
    : (p.priceFils / 100).toFixed(2);
  const n = product({ lang: at.lang, name: p.name, sku: p.id, brand,
    offers: { price: aed,
      availability: p.stock > 0 ? "InStock" : "OutOfStock" } });
  return named(n, `${at.base}#product-${p.id}`);
}
