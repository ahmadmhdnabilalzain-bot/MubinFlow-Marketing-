import test from 'node:test';
import assert from 'node:assert/strict';
import { filmOrder, rulesOf, scriptChecks } from
  './lib/social-film-script.mjs';
import { allowedScenes } from './lib/social-storyboard.mjs';

// a fictional client of another trade: a bakery, no screen on file
const bakery = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah' } },
  mustNotSay: ['Any price'], facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };
const f = filmOrder(bakery);
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  text: '', screen: '', ...more });
const good = () => ({ caption: 'Bread by 6.', motif: 'an empty tray',
  person: { who: 'a cafe owner', age: 45 }, shots: [shot(), shot(), shot(),
    shot(), shot({ motif: false }), shot({ motif: false }),
    shot({ motif: false, seconds: 4, text: 'At 6. Order a tasting' })] });

test('the rules and figures come from the client, not from another', () => {
  const rules = rulesOf(f);
  assert.match(rules, /Kestrel Bakery.*A cafe owner in Sharjah/s);
  assert.match(rules, /no real screen on file/);
  assert.doesNotMatch(rules, /alarm|broker|insur|demo|woman|thirties|\b45\b/i);
  assert.deepEqual([...f.figures], ['6']);
  assert.equal(f.cta, 'Order a tasting');
});

test('a script that holds this client\'s rules passes', () => {
  assert.deepEqual(scriptChecks(good(), f), []);
});

test('each broken rule is named', () => {
  const bad = (change, word) => {
    const s = good();
    change(s);
    assert.match(scriptChecks(s, f).join(';'), word);
  };
  bad((s) => { s.shots.at(-1).text = 'Bye'; }, /does not say Order a/);
  bad((s) => { s.shots[0].seconds = 20; }, /not 20 to 30/);
  bad((s) => { s.caption = 'AED 5'; }, /may not say/);
  bad((s) => { s.caption = '45 days ahead'; }, /not filed/);
  bad((s) => { s.shots[0].screen = 'x.png'; s.shots[0].still = ''; },
    /no filed screen/);
  bad((s) => { s.shots.at(-1).motif = true; }, /still there/);
  bad((s) => { s.person.age = 17; }, /no adult person/);
  bad((s) => { s.shots[0].still = ''; }, /no first frame/);
  bad((s) => { s.shots[0].still = 'a desk, car keys'; }, /cliche/);
});

test('a refused scene is said and rewritten; a stubborn one stops',
  async () => {
    const said = [];
    const check = (s) => (s.includes('bad') ? { ok: false, why: 'a brand' }
      : { ok: true, prompt: `P ${s}` });
    const got = await allowedScenes({ shots: [{ n: 1, still: 'bad one' }],
      check, rewrite: async () => 'a fine one', say: (x) => said.push(x) });
    assert.equal(got[0].prompt, 'P a fine one');
    assert.match(said[0], /shot 1 refused: a brand/);
    await assert.rejects(allowedScenes({ shots: [{ n: 2, still: 'bad' }],
      check, rewrite: async () => 'bad', say: () => {} }),
    /shot 2 is still refused: a brand/);
  });
