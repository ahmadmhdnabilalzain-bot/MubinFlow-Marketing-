// A box effect: what a join or the camera does to a clip's box, as
// data. `style` is CSS on the box (the page's div for the clip) and
// `filters` are SVG filter primitives the page builds into one filter.
import type { StyleValue } from './node';

/** One SVG filter primitive: its element name and attributes. */
export interface FilterPrimitive {
  /** Element name, e.g. "feGaussianBlur" or "feColorMatrix". */
  name: string;
  attrs: Record<string, string | number>;
}

export interface BoxEffect {
  style?: Record<string, StyleValue>;
  filters?: FilterPrimitive[];
}

const asText = (v: StyleValue): string => String(v);

/** Style keys that combine instead of the last one winning. */
const JOIN: Record<string, string> = { transform: ' ', filter: ' ' };

/**
 * Combines box effects, outermost first. Fixed order of the sources:
 * the camera, then the joins in the order the composition lists them.
 * `transform` strings are written in that order (CSS applies the last
 * one to the picture first, so the camera acts on what a join made);
 * `opacity` values multiply; `filter` strings are written in order;
 * any other key takes the last value given. `filters` lists are
 * chained in order into one SVG filter.
 */
export function combineBoxes(list: readonly BoxEffect[]): BoxEffect | null {
  const style: Record<string, StyleValue> = {};
  const filters: FilterPrimitive[] = [];
  for (const b of list) {
    for (const [k, v] of Object.entries(b.style ?? {})) {
      const had = style[k];
      if (k === 'opacity' && had !== undefined) {
        style[k] = Number(had) * Number(v);
      } else if (k in JOIN && had !== undefined) {
        style[k] = `${asText(had)}${JOIN[k]}${asText(v)}`;
      } else style[k] = v;
    }
    filters.push(...(b.filters ?? []));
  }
  const hasStyle = Object.keys(style).length > 0;
  if (!hasStyle && filters.length === 0) return null;
  return { ...(hasStyle ? { style } : {}),
    ...(filters.length ? { filters } : {}) };
}
