// What differs from the approved picture reaches the design seat as its
// task, not buried inside the concept's data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageTask, systemTask } from './lib/site-build/design.mjs';
import { differenceNote } from './lib/website-build-maker.mjs';

const c = { conceptText: 'A warm bakery.', pages: [{ key: 'home',
  name: 'Home', purpose: 'greet', sections: [] }], screenIds: [],
system: '{}', differences: differenceNote('the headline is smaller') };

const page = { key: 'home', name: 'Home', copy: {},
  doc: { en: { lead: [{ k: 'h1', t: 'Home' }], sections: [] } } };

test('both design tasks carry the differences after the concept data',
  () => {
    for (const task of [systemTask(c), pageTask(c, page)]) {
      const concept = task.indexOf('A warm bakery.');
      const end = task.indexOf('[END DATA]', concept);
      assert.ok(task.indexOf('remove these differences') > end, task);
      assert.match(task, /the headline is smaller/);
    }
  });
