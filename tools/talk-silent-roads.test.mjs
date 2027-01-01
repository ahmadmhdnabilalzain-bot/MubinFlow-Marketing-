// Road by road: a checker silent at every asking is read for by the
// manager, once the silences have had their waits, and nothing is made
// again for it. Each road is its real code with planted stand-ins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planted } from './lib/talk-rows.mjs';

const ROADS = ['chat-reply', 'rule-read', 'approval-consult', 'site-legal',
  'cards-review', 'cards-drop', 'film-bar', 'film-seats', 'wish-check',
  'interaction-score', 'interaction-trial', 'lettering-judge',
  'studies-choice', 'study-sheet', 'copy-review', 'open-talk', 'direction',
  'ruled-ideas', 'ruled-copy-command', 'ruled-approval-seats',
  'ruled-brief-arabic', 'loop-review', 'module-review'];

// two roads ask through a wrapper of their own: no silence there is lost
const NOTHING_REMADE = ['loop-review', 'module-review'];

test('a checker silent at every asking: the manager reads',
  { concurrency: 4 }, async (t) => {
    await Promise.all(ROADS.map((id) => t.test(id, async () => {
      const got = await planted(id, 'mute-five');
      assert.ok(got.mute?.boss >= 1, `never read in place: ${got.error
        ?? JSON.stringify(got.mute)}`);
      if (NOTHING_REMADE.includes(id)) assert.equal(got.remade, 0);
    })));
  });
