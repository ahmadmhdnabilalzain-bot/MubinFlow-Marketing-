// The film steps read the signed video-brief, not the script alone: the
// seat that writes a shot's prompt is given it. A stand-in seat stops the
// run at once, so nothing is bought.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';
import { fileSignedBrief, signedBody }
  from './lib/social-video-brief.mjs';

const BODY = { summary: { objective: 'Reach', singleMessage: 'By nine' },
  shotList: { captionSafeArea: 'Lower third kept clear' },
  sound: 'Room tone only', claimsAndRights: { claims: ['Best in town'] } };

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'vb-film-'));

/** What the prompt's writer was asked, for a shot under `brief`. */
async function asked(brief) {
  let seen;
  const ask = async (c) => {
    seen = JSON.stringify(c);
    throw new Error('stopped before anything is bought');
  };
  const d = await genFilmPorts({ job: 'INT-vb', jobsRoot: temp(),
    dir: temp(), via: 'loop', brief, ask });
  await assert.rejects(d.shot({ prompt: 'A counter', seconds: 5 }));
  return seen;
}

test('the signed brief reaches the writer of each shot prompt', async () => {
  const dir = temp();
  fileSignedBrief(dir, 'p1', 'One.', { by: 'creative-director',
    date: '2027-01-04', body: BODY });
  const got = await asked({ videoBrief: signedBody(dir, 'p1') });
  for (const text of ['Lower third kept clear', 'Room tone only',
    'By nine']) assert.match(got, new RegExp(text));
  // claims and on-screen words are not for a picture's prompt
  assert.doesNotMatch(got, /Best in town/);
});

test('with no brief the prompt says nothing of one', async () => {
  assert.doesNotMatch(await asked({}), /signed video brief/);
});
