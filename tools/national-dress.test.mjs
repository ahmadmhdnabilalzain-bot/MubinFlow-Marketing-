// Ruling of 24 December (org/settled/README.md): no generated person in
// Emirati national dress or presented as Emirati; no generated voice in
// Emirati dialect for an ad.
import test from 'node:test';
import assert from 'node:assert/strict';
import { emiratiVoiceFault, nationalDressFault }
  from './lib/national-dress.mjs';
import { characterOf, DRESS, sceneFaults } from './lib/social-people.mjs';

const BAD = ['A man in a white kandura weighs saffron',
  'the owner, kandoora and ghutra', 'a man in an agal',
  'an Emirati family at a table', 'an Emirati woman smiles',
  'رجل يرتدي كندورة بيضاء', 'A guest in national dress'];
for (const t of BAD) {
  test(`refused: ${t}`, () => {
    assert.match(nationalDressFault(t), /national dress|Emirati/);
  });
}

// the abaya and shayla too (the manual, 2.2.6.2): until the lead's note
// of 24 December a plain abaya passed
for (const t of ['A woman in a plain abaya at a counter',
  'a black shayla and dress', 'امرأة ترتدي عباية سوداء']) {
  test(`refused: ${t}`, () => {
    assert.match(nationalDressFault(t), /national dress/);
  });
}

for (const t of ['A woman in an ordinary headscarf and a long blouse',
  'A man in a shirt, no kandura, no ghutra', 'a cup of Emirati coffee',
  'a modern Emirati majlis, empty']) {
  test(`passes: ${t}`, () => assert.equal(nationalDressFault(t), ''));
}

test('a people scene in national dress is refused', () => {
  assert.match(sceneFaults('A man in a kandura at a till').join(' '),
    /national dress/);
});

test('the cast has no kandura to wear', () => {
  assert.equal('kandura' in DRESS, false);
  assert.equal('abaya' in DRESS, false);
  assert.equal(characterOf({ business: 'b', order: 'o',
    dress: 'kandura' }).ok, false);
});

test('a generated voice in Emirati dialect is refused', () => {
  assert.match(emiratiVoiceFault('Say it in Emirati Arabic'), /Emirati/);
  assert.match(emiratiVoiceFault('a man with an Emirati accent'),
    /Emirati/);
  // Gulf speech written out: shlon, alhin
  assert.match(emiratiVoiceFault('شلونك الحين'), /Emirati/);
  assert.equal(emiratiVoiceFault('اطلب الآن من المخبز'), '');
  assert.equal(emiratiVoiceFault('Fresh bread from the bakery'), '');
});
