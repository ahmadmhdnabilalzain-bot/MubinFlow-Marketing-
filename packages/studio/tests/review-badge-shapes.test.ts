// 5bd: code makes lettering only. A badge may sit on a plain circle;
// a tag with a hole, a ribbon or a star burst is a drawn thing.
import { describe, expect, it } from 'vitest';
import { drawnRefusal } from '../src/drawn';
import { section } from '../src/catalogue';
import { componentOf } from '../src/registry';

describe('badge shapes that draw a thing are refused', () => {
  it.each(['burst', 'ribbon', 'tag'])('refuses %s', (shape) => {
    expect(drawnRefusal('gfx-badge', { shape }))
      .toMatch(/never drawn in code/);
  });

  it.each([{}, { shape: 'circle' }])('keeps %o', (props) => {
    expect(drawnRefusal('gfx-badge', props)).toBeNull();
  });

  it('the offer recipe draws a plain circle', () => {
    const def = componentOf('recipe-offer-badge');
    expect(JSON.stringify(def)).not.toContain('burst');
  });

  it('the catalogue offers the circle only', () => {
    const text = section(componentOf('gfx-badge')!);
    expect(text).not.toMatch(/burst|ribbon|\btag\b/);
  });
});
