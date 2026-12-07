// Shared by the joins: direction by reading order, rounding, motion.
import type { BoxEffect } from '../../box';
import type { StyleValue } from '../../node';

export type Reading = 'ltr' | 'rtl';
export type Way = 'forward' | 'back' | 'up' | 'down';

export const WAYS: readonly Way[] = ['forward', 'back', 'up', 'down'];
export const READINGS: readonly Reading[] = ['ltr', 'rtl'];

/** Side the new picture comes from, as a unit vector: forward is the way a
 * page turns, so the new picture comes in from the end of the line
 * (right in English, left in Arabic) and the old one leaves toward the
 * start. Up has the new picture rise from below. Up and down do not
 * mirror. */
export function wayVector(way: Way, reading: Reading): [number, number] {
  const sign = reading === 'rtl' ? -1 : 1;
  if (way === 'forward') return [sign, 0];
  if (way === 'back') return [-sign, 0];
  return way === 'up' ? [0, 1] : [0, -1];
}

/** Rounded for CSS: sub-pixel noise is not worth a longer string. */
export const fx = (n: number): number => Math.round(n * 1e3) / 1e3;

/** A box effect from a transform and an optional blur and opacity. */
export function box(
  parts: string[], extra: Record<string, StyleValue> = {},
): BoxEffect {
  return { style: { ...(parts.length ? { transform: parts.join(' ') } : {}),
    ...extra } };
}

/** Raised above the other clips only while the window is open: the
 * join's own clips are held at rest outside it. */
export const RAISE = 90000;
export const inside = (t: number): boolean => t > 0 && t < 1;
