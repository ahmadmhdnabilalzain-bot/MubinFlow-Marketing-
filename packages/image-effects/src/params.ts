// The live values of one editor: numbers, choices, flags, colours and
// text, starting at the page's own defaults and changed by the caller.
import { type MarketingLook, marketingLook } from './looks';
import { hex, type Rgb } from './raster';

export interface MarketingOverrides {
  nums?: Record<string, number>;
  choices?: Record<string, string>;
  colours?: Record<string, string>;
  texts?: Record<string, string>;
}

export interface MarketingParams {
  readonly slug: string;
  /** A control's value; `fallback` when the page has no such control. */
  num(key: string, fallback?: number): number;
  /** The first of these controls the page has, as a number. */
  pick(keys: readonly string[], fallback: number): number;
  /** The value as a 0..1 share of its range. */
  frac(key: string): number;
  str(key: string): string;
  on(key: string): boolean;
  col(key: string): Rgb;
  text(key: string): string;
  /** Contrast as a -1..1 amount, whatever scale the page uses. */
  contrast(): number;
  /** Brightness as a -1..1 amount. */
  brightness(): number;
}

const camel = (s: string): string => s.toLowerCase()
  .replace(/[^a-z0-9]+(.)?/g, (_, c: string | undefined) =>
    (c ? c.toUpperCase() : ''));

export function marketingColourKey(label: string): string {
  return camel(label);
}

export function marketingParams(look: MarketingLook | string,
  base: MarketingOverrides = {}, over: MarketingOverrides = {}):
  MarketingParams {
  const l = typeof look === 'string' ? marketingLook(look) : look;
  const nums = { ...base.nums, ...over.nums };
  const choices = { ...base.choices, ...over.choices };
  const colours = { ...base.colours, ...over.colours };
  const texts = { ...base.texts, ...over.texts };
  const spec = (k: string) => l.controls.find((c) => c.key === k);
  const num = (k: string, fallback?: number): number => {
    const v = nums[k] ?? spec(k)?.def ?? fallback;
    if (v === undefined) {
      throw new Error(`image-effects: ${l.slug} has no ${k}`);
    }
    return v;
  };
  const scaleOf = (k: string): number => {
    const c = spec(k);
    return c && c.max >= 10 ? (k === 'contrast' ? 100 : c.max) : 1;
  };
  return {
    slug: l.slug, num,
    pick: (keys, fallback) => {
      const k = keys.find((x) => nums[x] !== undefined || spec(x));
      return k === undefined ? fallback : num(k);
    },
    frac: (k) => {
      const c = spec(k);
      return c ? (num(k) - c.min) / ((c.max - c.min) || 1) : 0;
    },
    str: (k) => choices[k] ?? l.choices.find((c) => c.key === k)
      ?.options[0] ?? '',
    on: (k) => (choices[k] ?? l.choices.find((c) => c.key === k)
      ?.options[0]) === 'on',
    col: (k) => hex(colours[k] ?? '#808080'),
    text: (k) => texts[k] ?? '',
    contrast: () => {
      const c = spec('contrast');
      if (!c) return 0;
      return c.min > 0 ? num('contrast') - 1 : num('contrast')
        / scaleOf('contrast');
    },
    brightness: () => (spec('brightness') ? num('brightness')
      / scaleOf('brightness') : 0),
  };
}
