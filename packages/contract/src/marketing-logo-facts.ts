// What the logo makers need from the intake (LEDGER 5be, 5dq): the one
// reading for the payment door and for the fact sheet, so a list that
// could not be made from is never paid. An e-mail, a phone or an address
// the client has none of is answered `none`, and the set is made without.
import { marketingLogoItems, marketingLogoNameParts }
  from "./marketing-logo-stamp";

/** The logo kit knows five sectors; an intake sector is read into one.
 * A sector the flow added is `trade`, which makes no claim of its own. */
const KIT: Readonly<Record<string, readonly string[]>> = {
  health: ["health"],
  hospitality: ["food-drink", "hotels-hospitality", "events",
    "travel-tourism", "beauty-salons", "fitness-wellness"],
  contracting: ["construction", "home-services", "interiors-architecture",
    "industrial"],
  "professional-services": ["consultancy", "law", "finance", "software",
    "property", "education"],
  trade: [],
};
export const marketingKitSector = (sector: string): string =>
  Object.keys(KIT).find((k) => k === sector || KIT[k]!.includes(sector))
    ?? "trade";

const NONE = /^\s*(none|\u0644\u0627 \u064a\u0648\u062c\u062f)\s*[.!]?\s*$/i;
export const marketingFactNone = (say: string): boolean => NONE.test(say);
export const marketingPublicPhones = (say: string): string[] =>
  (say.match(/\+?\d[\d ()-]{6,}\d/g) ?? []).map((p) => p.trim());
export const marketingPublicEmail = (say: string): string | undefined =>
  /[\w.+-]+@[\w-]+(\.[\w-]+)+/.exec(say)?.[0];

/** The facts still missing, by name; empty when the kit can be made. */
export function marketingLogoMissing(floor: Record<string, string>,
  sector: string | undefined, languages: readonly ("en" | "ar")[]):
string[] {
  const say = (k: string) => (floor[k] ?? "").trim();
  const names = marketingLogoNameParts(say("names"));
  const has = (k: string, read: boolean) =>
    read || marketingFactNone(say(k));
  return [
    ...(sector ? [] : ["sector"]),
    ...(languages.length ? [] : ["language"]),
    ...(names.en ? [] : ["English name"]),
    ...(languages.includes("ar") && !names.ar ? ["Arabic name"] : []),
    ...(say("publicAddress") ? [] : ["public address"]),
    ...(has("publicPhone",
      marketingPublicPhones(say("publicPhone")).length > 0)
      ? [] : ["public phone"]),
    ...(has("publicEmail", !!marketingPublicEmail(say("publicEmail")))
      ? [] : ["public email"]),
    ...(say("about") ? [] : ["about the business"]),
    ...(marketingLogoItems(say("services")).length ? [] : ["services"]),
  ];
}
