import type { City, Leaf, Place } from "../src/types";

export const TOWN: City = { id: "dubai", en: "Testville", ar: "تجريبية",
  authority: "other", districts: [] };

export const WIDGETS: Leaf = {
  id: "made-up-widgets", group: "made-up", en: "Widget shop", ar: "ودجت",
  activities: ["widget"], mapCategory: "store",
  playbook: "retail-and-online-stores", watched: null,
  activitySource: "made up", forms: ["showroom"], siblings: [],
};

export const GADGETS: Leaf = { ...WIDGETS, id: "made-up-gadgets",
  en: "Gadget shop", activities: ["gadget"] };

export function place(
  id: string, rating: number, reviews: number | null, o: Partial<Place> = {},
): Place {
  return { id, name: `Shop ${id}`, chain: false, operating: true, rating,
    reviews, seenIn: ["maps"], licenceChecked: false, followers: null,
    query: "made up query", readOn: "2026-01-15", ...o };
}

export const SIBLING: Leaf = { ...WIDGETS, id: "made-up-sprockets",
  en: "Sprocket shop", activities: ["sprocket"] };
export const WITH_SIB: Leaf = { ...WIDGETS, siblings: [SIBLING.id] };
export const kinds = (id: string): Leaf | undefined =>
  [WIDGETS, GADGETS, SIBLING, WITH_SIB].find((l) => l.id === id);
