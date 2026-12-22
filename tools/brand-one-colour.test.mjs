// A brand of one colour passes the card contrast gate: its ink and
// ground are derived from that colour, and the site keeps the colour.
import test from 'node:test';
import assert from 'node:assert/strict';
import { withInkAndGround } from './lib/brand-pair.mjs';
import { keptColourFaults } from './lib/gate-rules-card.mjs';
import { contrastProblems, contrastRatio }
  from './lib/make-concept-design.mjs';
import { themeOf } from './lib/site-build/theme.mjs';
import { groundFacts } from './lib/concept-facts-ground.mjs';

const order = (hex) => ({ brand: { kind: 'existing',
  logo: { file: 'logo.svg' }, colours: [{ hex }] } });

test('ink on ground meets contrast for any one colour', () => {
  for (const c of ['FFE600', '10151C', 'FFFFFF', '000000', 'C2410C']) {
    const [kept, ink, ground] = withInkAndGround([c]);
    assert.equal(kept, c);
    assert.ok(contrastRatio(ink, ground) >= 4.5, c);
    const look = `Body #${ink} on #${ground}; head #${ground} on #${ink}.`;
    assert.deepEqual(contrastProblems(look, 'card'), []);
    assert.deepEqual(keptColourFaults({ look }, 'a', order(`#${c}`)), []);
  }
  assert.deepEqual(withInkAndGround(['111111', 'EEEEEE']),
    ['111111', 'EEEEEE']);
});

test('a colour of nowhere is still refused', () => {
  assert.equal(keptColourFaults({ look: '#123456' }, 'a',
    order('#C2410C')).length, 1);
});

test('the built site wears the one colour', () => {
  const t = themeOf(['#C2410C']);
  assert.equal(t.accent.toUpperCase(), '#C2410C');
  assert.ok(contrastRatio(t.ink.slice(1), t.bg.slice(1)) >= 4.5);
});

test('the concept keeps a palette of three from one colour', () => {
  const brand = { colours: ['C2410C'], logo: 'logo.svg' };
  const rule = { marketingLogoForGround: () => 'logo.svg' };
  assert.deepEqual(groundFacts({ palette: [] }, brand, rule).palette,
    withInkAndGround(['C2410C']));
});
