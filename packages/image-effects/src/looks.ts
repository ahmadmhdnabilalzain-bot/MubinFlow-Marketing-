// The control sheet of every page, read from looks.json (made by
// scripts/gen-looks.mjs from the catalogue captures) into typed specs.
import raw from './looks.json';

export interface MarketingControl {
  key: string; group: string; label: string;
  min: number; max: number; step: number; def: number;
}
export interface MarketingChoice {
  key: string; options: string[]; more: number;
}
export interface MarketingLook {
  slug: string; name: string;
  controls: MarketingControl[];
  choices: MarketingChoice[];
  colours: string[]; texts: string[]; exports: string[];
}
interface RawLook {
  slug: string; name: string; controls: string[]; choices: string[];
  other: string[]; exports: string[];
}

const camel = (s: string): string => s.toLowerCase()
  .replace(/[^a-z0-9]+(.)?/g, (_, c: string | undefined) =>
    (c ? c.toUpperCase() : ''));

const RANGE = new RegExp('^(.*?): (.*?) (-?[\\d.]+)\\.\\.(-?[\\d.]+)'
  + ' step ([\\d.]+) = (.*)$');

function control(line: string, seen: Set<string>): MarketingControl | null {
  const m = RANGE.exec(line);
  if (!m) return null;
  const [, group = '', label = '', lo, hi, step, def] = m;
  let key = camel(label);
  if (seen.has(key)) key = camel(`${group} ${label}`);
  seen.add(key);
  return { key, group: group === '-' ? '' : group, label,
    min: Number(lo), max: Number(hi), step: Number(step),
    def: Number(def) };
}

function choice(s: string): MarketingChoice | null {
  const m = /^choice (\w+): (.*)$/.exec(s);
  if (!m) return null;
  const opts = (m[2] ?? '').split(' | ');
  const tail = opts.pop() ?? '';
  const more = /\(\+(\d+) more\)$/.exec(tail);
  opts.push(tail.replace(/ \(\+\d+ more\)$/, ''));
  return { key: m[1] ?? '', options: opts, more: more ? Number(more[1]) : 0 };
}

function look(r: RawLook): MarketingLook {
  const seen = new Set<string>();
  return {
    slug: r.slug, name: r.name,
    controls: r.controls.map((l) => control(l, seen))
      .filter((c): c is MarketingControl => c !== null),
    choices: r.choices.map(choice)
      .filter((c): c is MarketingChoice => c !== null),
    colours: r.other.filter((o) => o.startsWith('color '))
      .map((o) => o.slice(6)),
    texts: r.other.filter((o) => o.startsWith('text '))
      .map((o) => o.slice(5)),
    exports: r.exports,
  };
}

export const MARKETING_LOOKS: readonly MarketingLook[] =
  (raw as RawLook[]).map(look);

export const marketingLook = (slug: string): MarketingLook => {
  const l = MARKETING_LOOKS.find((x) => x.slug === slug);
  if (!l) throw new Error(`image-effects: no look ${slug}`);
  return l;
};
