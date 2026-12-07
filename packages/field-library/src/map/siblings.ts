import type { Leaf } from "../types";

/** The nearest kinds, nearest first: the widening is one step at a time. */
const NEAR: Record<string, string[]> = {
  pizza: ["restaurant-italian", "fast-food", "burgers"],
  burgers: ["fried-chicken", "fast-food", "pizza"],
  shawarma: ["restaurant-arabic", "lebanese", "fast-food"],
  "fried-chicken": ["burgers", "fast-food"],
  sushi: ["restaurant-asian", "chinese", "thai-viet"],
  emirati: ["restaurant-arabic", "lebanese"],
  lebanese: ["restaurant-arabic", "shawarma", "turkish-persian"],
  "restaurant-arabic": ["lebanese", "emirati", "shawarma"],
  "restaurant-italian": ["pizza", "french-fine"],
  "restaurant-steak": ["restaurant-seafood", "french-fine"],
  "specialty-coffee": ["roastery", "cafe"],
  roastery: ["specialty-coffee", "cafe"],
  cafe: ["specialty-coffee", "bakery", "brunch"],
  bakery: ["patisserie", "cafe"],
  patisserie: ["bakery", "ice-cream"],
  "bar-lounge": ["nightclub", "brunch"],
  nightclub: ["bar-lounge"],
  dental: ["dental-implants", "dental-ortho", "clinic-general"],
  "dental-ortho": ["dental", "dental-implants"],
  "dental-implants": ["dental", "dental-ortho"],
  "aesthetic-clinic": ["dermatology", "plastic-surgery"],
  dermatology: ["aesthetic-clinic"],
  gym: ["boutique-fitness", "personal-training"],
  "boutique-fitness": ["gym", "personal-training"],
  "dealer-new": ["dealer-used", "rental"],
  "dealer-used": ["dealer-new"],
  rental: ["rental-luxury-subscription", "dealer-used"],
  broker: ["developer", "property-management"],
  developer: ["broker"],
  law: ["legal-corporate"],
  "legal-corporate": ["legal-property", "audit-tax"],
  hotel: ["hotel-apartments", "resort"],
  resort: ["hotel"],
};

/** Siblings from the table, then same group and map category. */
export function withSiblings(all: Leaf[]): Leaf[] {
  return all.map((l) => {
    const named = (NEAR[l.id] ?? []).filter((id) =>
      all.some((x) => x.id === id));
    const same = all.filter((x) => x.id !== l.id && x.group === l.group &&
      x.mapCategory === l.mapCategory && !named.includes(x.id))
      .map((x) => x.id);
    return { ...l, siblings: [...named, ...same] };
  });
}
