import { describe, expect, it } from 'vitest';
import { propLine } from '../src/catalogue';
import { p, propsSchema } from '../src/props';
import { factList } from '../src/components/factlist';

const many = (n: number) => Array.from({ length: n },
  () => ({ text: 'A fact', lang: 'en' }));

describe('a text list prints its own limit', () => {
  it('says "or more" for an open list, never "1 or 2"', () => {
    const line = propLine(p.texts('labels', 'Names.', { min: 2 }));
    expect(line).toContain('list of text {text, lang}, 2 or more');
    expect(propLine(p.texts('x', 'X.'))).toContain('1 or more');
  });
  it('gives a capped list its range, and refuses past it', () => {
    const items = factList.meta.id === 'fact-list'
      ? factList.props.find((s) => s.name === 'items') : undefined;
    if (!items) throw new Error('fact-list has no items');
    expect(propLine(items)).toContain('1 to 5');
    expect(propsSchema([items]).safeParse({ items: many(5) }).success)
      .toBe(true);
    expect(propsSchema([items]).safeParse({ items: many(6) }).success)
      .toBe(false);
  });
});
