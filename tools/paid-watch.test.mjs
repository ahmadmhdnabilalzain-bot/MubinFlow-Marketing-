// A film already watched is not watched again: the same bytes and the
// same question read the viewer's words back.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { command } from './lib/paid-answers.mjs';
import { watchPeople } from './lib/motion-people.mjs';
import { MOTION_ROLE } from './lib/motion-gemini.mjs';
import { writeCap } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const dir = tempDir('paid-watch-');
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
writeCap(path.join(dir, 'jobs', 'internal', 'INT-watch'), 100);
const film = path.join(dir, 'film.mp4');
let sent = 0;
// the stand-in network: nothing leaves the machine
globalThis.fetch = async () => {
  sent += 1;
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [
    { text: `{"youngest":30,"seen":["take ${sent}"]}` }] } }] }),
  { status: 200, headers: { 'content-type': 'application/json' } });
};
const usage = { job: 'INT-watch', step: 'watch', role: MOTION_ROLE,
  use: 'video-notes',
  service: 'social-content' };
const watch = (bytes, prompt) => {
  fs.writeFileSync(film, bytes);
  return command(() => watchPeople(film, usage, prompt));
};

test('the same film and question are watched once', async () => {
  const a = await watch('not really a film', 'Who is seen?');
  const b = await watch('not really a film', 'Who is seen?');
  assert.equal(sent, 1);
  assert.deepEqual(b, a);
  await watch('another cut', 'Who is seen?');
  await watch('not really a film', 'What is said?');
  assert.equal(sent, 3);
});
