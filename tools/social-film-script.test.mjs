import test from 'node:test';
import assert from 'node:assert/strict';
import { citeFigures, filmOrder, rulesOf, scriptChecks } from
  './lib/social-film-script.mjs';
import { drinkFault } from './lib/scene-drink.mjs';
import { sceneFaults } from './lib/social-people.mjs';
import { allowedScenes } from './lib/social-storyboard.mjs';

// a fictional client of another trade: a bakery, no screen on file
const bakery = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah' } },
  mustNotSay: ['Any price'], facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };
const f = filmOrder(bakery);
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door',
  text: '', screen: '', ...more });
const good = () => ({ caption: 'Bread by 6.', motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(),
    shot(), shot({ motif: false }), shot({ motif: false }),
    shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] });

test('the rules and figures come from the client, not from another', () => {
  const rules = rulesOf(f);
  assert.match(rules, /Kestrel Bakery.*A cafe owner in Sharjah/s);
  assert.match(rules, /no real screen on file/);
  assert.doesNotMatch(rules, /alarm|broker|insur|demo|thirties|\b45\b/i);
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
  bad((s) => { s.shots.at(-1).text = 'Order a tasting'; }, /does not name/);
  bad((s) => { s.shots[0].text = 'a b c d e f g h i'; },
    /eight words/);
  bad((s) => { s.shots[0].still = 'an amber drink in a heavy glass'; },
    /alcohol/);
  bad((s) => { s.shots[0].heard = ''; }, /what is heard/);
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

test('a drink that reads as alcohol is refused unless the order allows it',
  () => {
    const scene = 'a man at a table with a glass of wine';
    assert.match(sceneFaults(scene).join(';'), /alcohol/);
    assert.deepEqual(sceneFaults(scene, { drink: true }), []);
    assert.equal(drinkFault('karak in a small clear glass, amber light'), null);
    assert.equal(drinkFault('a quiet table, no wine'), null);
  });

test('a printed figure names its filed fact, or there is no page', () => {
  const s = { shots: [{ text: 'At 6, every day.' }, { text: 'Hello' }] };
  assert.equal(citeFigures(s, bakery).shots[0].fact, 'offers[0] (their site)');
  assert.throws(() => citeFigures({ shots: [{ text: '45 and 30' }] },
    bakery), /no filed fact says 45, 30/);
});
