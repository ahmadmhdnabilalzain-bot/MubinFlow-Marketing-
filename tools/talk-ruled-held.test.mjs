// A ruled talk goes on only when both sides have confirmed it: the
// concept edit, the film bar and the picture's review, each with a ruling
// that lets the work stand and one side that never confirms. The real
// roads run; the seats are stand-ins, so nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { conceptRun, filmRun, pictureRun }
  from './lib/talk-silent-testkit.mjs';

for (const silent of ['creative-director', 'copywriter']) {
  test(`concept edit, ${silent} never confirms: held`, async () => {
    const got = await conceptRun(silent);
    assert.equal(got.error?.name, 'TalkHeld', got.error?.message);
  });
}

for (const silent of ['creative-director', 'film-editor']) {
  test(`film bar, ${silent} never confirms: a later pass is held`,
    async () => {
      const got = await filmRun(silent);
      assert.deepEqual(got.went, []);
      assert.equal(got.talk.state === 'confirmed', false);
    });
}

for (const silent of ['creative-director', 'generation-specialist']) {
  // the step's own sign gate holds this one; the test keeps it so
  test(`picture review, ${silent} never confirms: nothing is remade`,
    async () => {
      const got = await pictureRun(silent);
      assert.equal(got.ruled, true, 'the manager ruled');
      assert.equal(got.afterRuling, 0, 'pictures made after the ruling');
      assert.deepEqual(got.signed, ['website-concept']);
    });
}
