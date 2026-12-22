import test from 'node:test';
import assert from 'node:assert/strict';
import { scriptChecks } from './lib/social-film-script.mjs';

const shot = (more) => ({ seconds: 3, alarm: true, still: 's', words: '',
  text: '', ...more });
const good = () => ({ caption: 'Renewals, flagged.', shots: [shot(), shot(),
  shot(), shot(), shot({ screen: true, still: '', alarm: false }),
  shot({ alarm: false }), shot({ alarm: false,
    text: 'Renewals flagged 45 days ahead. Book a demo' })] });

test('a script that holds the rules passes', () => {
  assert.deepEqual(scriptChecks(good()), []);
});

test('each broken rule is named', () => {
  const bad = (change, word) => {
    const s = good();
    change(s);
    assert.match(scriptChecks(s).join(';'), word);
  };
  bad((s) => { s.shots.pop(); }, /Book a demo/);
  bad((s) => { s.shots[0].seconds = 20; }, /not 20 to 30/);
  bad((s) => { s.caption = 'On the app store'; }, /may not say/);
  bad((s) => { s.caption = 'We cut 70 hours'; }, /not filed/);
  bad((s) => { s.shots[4].screen = false; }, /product shows once/);
  bad((s) => { s.shots.at(-1).alarm = true; }, /still sounds/);
  bad((s) => { s.shots[0].still = ''; }, /no first frame/);
});
