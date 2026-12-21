// The element catalogue a maker asks (LIB-11): which elements exist, by
// family and mood. It lists what the brief can draw on; nothing here is
// a layout, a page or a download (4tj).
import { FORM_ELEMENTS } from "./forms";
import type { KitMood, KitSpec } from "./kit";
import { LAYOUT_ELEMENTS } from "./layout";
import { ACTION_ELEMENTS } from "./actions";
import { FEEDBACK_ELEMENTS } from "./feedback";
import { PRESS_ELEMENTS } from "./bank-press";
import { CONTROL_ELEMENTS } from "./bank-control";
import { MOTION_ELEMENTS } from "./bank-motion";
import { SURFACE_ELEMENTS } from "./bank-surface";
import { CHART_ELEMENTS } from "./charts";

export type CatalogueEntry = { id: string; unit: string; family: string;
  name: string; summary: string; mood: KitMood[]; tune: string[] };

const kit = (unit: string, list: KitSpec[]): CatalogueEntry[] =>
  list.map((s) => ({ id: `${unit}.${s.id}`, unit, family: s.family,
    name: s.name, summary: s.summary, mood: s.mood, tune: s.tune }));

/** Every element a maker may draw on, form elements included. */
export const ELEMENT_CATALOGUE: CatalogueEntry[] = [
  ...FORM_ELEMENTS.map((s) => ({ id: `forms.${s.id}`, unit: "forms",
    family: s.family, name: s.name, summary: s.summary,
    mood: ["precise" as KitMood], tune: s.tune })),
  ...kit("layout", LAYOUT_ELEMENTS), ...kit("actions", ACTION_ELEMENTS),
  ...kit("feedback", FEEDBACK_ELEMENTS),
  ...kit("bank-press", PRESS_ELEMENTS),
  ...kit("bank-control", CONTROL_ELEMENTS),
  ...kit("bank-motion", MOTION_ELEMENTS),
  ...kit("bank-surface", SURFACE_ELEMENTS),
  ...kit("charts", CHART_ELEMENTS)];

export const elementFamilies = (): string[] =>
  [...new Set(ELEMENT_CATALOGUE.map((e) => e.family))].sort();

/** Elements by family and mood; either may be left out. */
export function pickElements(q: { family?: string; mood?: KitMood } = {}):
  CatalogueEntry[] {
  return ELEMENT_CATALOGUE.filter((e) => (!q.family || e.family === q.family)
    && (!q.mood || e.mood.includes(q.mood)));
}
