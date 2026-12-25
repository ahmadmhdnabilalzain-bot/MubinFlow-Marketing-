// Property specs: one declaration gives the validator, the readable
// refusal messages and the catalogue, so they cannot drift apart.
import { z } from 'zod';
import { EASE_NAMES } from './easing';

export type Lang = 'en' | 'ar';
export interface TextValue {
  text: string;
  lang: Lang;
}

export type PropKind =
  | 'num' | 'int' | 'str' | 'bool' | 'enum' | 'color' | 'text'
  | 'texts' | 'words' | 'ease' | 'source';

export interface PropSpec {
  name: string;
  kind: PropKind;
  desc: string;
  /** Optional when a default is given or `optional` is true. */
  optional?: boolean;
  def?: unknown;
  min?: number;
  max?: number;
  options?: readonly string[];
}

type Opts = Partial<Omit<PropSpec, 'name' | 'kind' | 'desc'>>;
const mk = (kind: PropKind) =>
  (name: string, desc: string, o: Opts = {}): PropSpec =>
    ({ name, kind, desc, ...o });

export const p = {
  num: mk('num'),
  int: mk('int'),
  str: mk('str'),
  bool: mk('bool'),
  color: mk('color'),
  text: mk('text'),
  texts: mk('texts'),
  words: mk('words'),
  source: mk('source'),
  ease: (name: string, desc: string, def = 'standard'): PropSpec =>
    ({ name, kind: 'ease', desc, def, options: EASE_NAMES }),
  oneOf: (
    name: string, desc: string, options: readonly string[], def?: string,
  ): PropSpec =>
    ({ name, kind: 'enum', desc, options, ...(def ? { def } : {}) }),
};

export const textValue = z.strictObject({
  text: z.string().min(1, 'text must not be empty'),
  lang: z.enum(['en', 'ar'], { error: 'lang must be "en" or "ar"' }),
});

export const timedWord = z.strictObject({
  text: z.string().min(1),
  lang: z.enum(['en', 'ar']),
  from: z.number().int().min(0),
  to: z.number().int().min(0),
});

function numeric(s: PropSpec, whole: boolean): z.ZodType {
  let n: z.ZodNumber = z.number({ error: `${s.name} must be a number` });
  if (whole) n = n.int(`${s.name} must be a whole number`);
  if (s.min !== undefined) n = n.min(s.min, `${s.name} is at least ${s.min}`);
  if (s.max !== undefined) n = n.max(s.max, `${s.name} is at most ${s.max}`);
  return n;
}

function base(s: PropSpec): z.ZodType {
  switch (s.kind) {
    case 'num': return numeric(s, false);
    case 'int': return numeric(s, true);
    case 'bool': return z.boolean({ error: `${s.name} must be true or false` });
    case 'color':
      return z.string().regex(/^#[0-9a-fA-F]{6}$/,
        `${s.name} must be a colour like #1a2b3c`);
    case 'text': return textValue;
    case 'texts': {
      const list = z.array(textValue).min(s.min ?? 1);
      return s.max === undefined ? list : list.max(s.max);
    }
    case 'words': return z.array(timedWord).min(1);
    case 'enum': case 'ease':
      return z.enum(s.options as [string, ...string[]], {
        error: `${s.name} must be one of: ${(s.options ?? []).join(', ')}`,
      });
    default: return z.string({ error: `${s.name} must be text` }).min(1);
  }
}

export const isOptional = (s: PropSpec): boolean =>
  s.optional === true || s.def !== undefined;

export function propsSchema(specs: readonly PropSpec[]): z.ZodType {
  const shape: Record<string, z.ZodType> = {};
  for (const s of specs) {
    const t = base(s);
    shape[s.name] = isOptional(s) ? t.optional() : t;
  }
  return z.strictObject(shape);
}

/** Fills defaults for optional properties. */
export function withDefaults<T>(
  specs: readonly PropSpec[], given: Record<string, unknown>,
): T {
  const out: Record<string, unknown> = { ...given };
  for (const s of specs) {
    if (out[s.name] === undefined && s.def !== undefined) out[s.name] = s.def;
  }
  return out as T;
}
