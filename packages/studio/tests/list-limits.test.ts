// A capped list property refuses past its limit.
import { describe, expect, it } from 'vitest';
import { propsSchema } from '../src/props';
import { factList } from '../src/components/factlist';

const many = (n: number) => Array.from({ length: n },
  () => ({ text: 'A fact', lang: 'en' }));

describe('a capped list', () => {
  it('takes its limit and refuses one more', () => {
    const items = factList.props.find((s) => s.name === 'items');
    if (!items) throw new Error('fact-list has no items');
    expect(propsSchema([items]).safeParse({ items: many(5) }).success)
      .toBe(true);
    expect(propsSchema([items]).safeParse({ items: many(6) }).success)
      .toBe(false);
  });
});
