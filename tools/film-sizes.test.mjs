// Rule 5ay: films are made in 1080p and 720p only. One shared list,
// and the doors that are not TypeScript packages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import {
  FILM_SIZES, filmSizeNameProblem, filmSizeProblem,
} from '../org/film-sizes.mjs';
import { parseExports } from './lib/web-exports.mjs';

test('the list allows 1080p and 720p shapes and refuses more', () => {
  for (const [w, h] of [[1920, 1080], [1080, 1920], [1080, 1350],
    [1280, 720], [1920, 822]]) assert.equal(filmSizeProblem(w, h), null);
  for (const [w, h] of [[3840, 2160], [2160, 3840], [2520, 1080],
    [1200, 1200]]) assert.match(filmSizeProblem(w, h), /1080p or 720p/);
  assert.equal(filmSizeNameProblem('720p'), null);
  assert.equal(filmSizeNameProblem('1080x1080'), null);
  assert.equal(filmSizeNameProblem('6 s'), null);
  assert.match(filmSizeNameProblem('3840x2160'), /1080p or 720p/);
  assert.match(filmSizeNameProblem('4K'), /nothing was spent/);
  assert.match(filmSizeNameProblem('480p'), /not made/);
});

test('a client export is made in 1080p or 720p only', () => {
  const width = (words) => parseExports(words).width;
  assert.equal(width('mp4 4K'), 1920);
  assert.equal(width('mp4 3000 px'), 1920);
  assert.equal(width('mp4 800 px wide'), 1280);
  assert.equal(width('webm 720p'), 1280);
  assert.equal(width('mp4 1600 px'), 1920);
});

test('the studio engine holds the same limits (site films)', () => {
  const py = fs.readFileSync('engines/gpu-studio/studio_jobs.py', 'utf8');
  assert.match(py, new RegExp(`FILM_SHORT, FILM_LONG = `
    + `${FILM_SIZES.maxShortSide}, ${FILM_SIZES.maxLongSide}`));
});
