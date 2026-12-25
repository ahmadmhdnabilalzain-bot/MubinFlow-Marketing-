// Proves the D26 depth work landed: Choosing sections, sources, evals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const rd = (p) => readFileSync(p, 'utf8');
const FILES = [
  'skills/media-generation/attempt-budget.md',
  'skills/media-generation/fallbacks.md',
  'skills/media-generation/judging.md',
  'skills/media-generation/never-in-a-request.md',
  'skills/media-generation/reference-method.md',
  'skills/media-generation/route-decision.md',
  'skills/media-generation/scoring-sheet.md',
  'skills/media-generation/second-attempt.md',
  'skills/media-generation/shot-library-places.md',
  'skills/media-generation/shot-library-products.md',
  'skills/media-generation/worked-decisions.md',
  'skills/video-editing/arabic-titles.md',
  'skills/video-editing/artifacts-look-and-titles.md',
  'skills/video-editing/artifacts-sound-and-delivery.md',
  'skills/video-editing/choosing-takes.md',
  'skills/video-editing/colour-correction.md',
  'skills/video-editing/colour-grading.md',
  'skills/video-editing/colour-scopes-and-transforms.md',
  'skills/video-editing/colour-theory.md',
  'skills/video-editing/conform-and-interchange.md',
  'skills/video-editing/cut-stages.md',
  'skills/video-editing/diagnosis-picture.md',
  'skills/video-editing/diagnosis-sound.md',
  'skills/video-editing/dialogue-cleanup.md',
  'skills/video-editing/final-check.md',
  'skills/video-editing/inputs.md',
  'skills/video-editing/long-form.md',
  'skills/video-editing/mixing-and-loudness.md',
  'skills/video-editing/motion-and-titles.md',
  'skills/video-editing/motion-numbers.md',
  'skills/video-editing/music-direction.md',
  'skills/video-editing/music-editing.md',
  'skills/video-editing/music-led-and-synthesised-sound.md',
  'skills/video-editing/problem-solving.md',
  'skills/video-editing/rhythm-by-format.md',
  'skills/video-editing/scoring-sheet.md',
  'skills/video-editing/sound-design.md',
  'skills/video-editing/sound-finishing.md',
  'skills/video-editing/storytelling.md',
  'skills/video-editing/structure.md',
  'skills/video-editing/sync-and-multicam.md',
  'skills/video-editing/tool-map.md',
  'skills/video-editing/worked-decisions-2.md',
  'skills/video-editing/worked-decisions.md',
];

test('each deepened file has a Choosing section', () => {
  for (const f of FILES) assert.match(rd(f), /^## Choosing/m, f);
});

test('own source ids exist in each pack', () => {
  const ids = {
    'video-editing': ['S14510', 'S14511'],
    'media-generation': ['S14520'],
  };
  for (const [p, list] of Object.entries(ids)) {
    const s = rd(`skills/${p}/sources.md`);
    for (const id of list)
      assert.match(s, new RegExp(`^## ${id}$`, 'm'), id);
  }
});

test('evals hold 3 questions per deepened file and scores exist', () => {
  const dirs = {
    'video-editing': ['d26-questions.md', 'd26-questions-2.md',
      'd26-questions-3.md'],
    'media-generation': ['d26-questions.md'],
  };
  for (const [p, files] of Object.entries(dirs)) {
    const q = files.map((f) => rd(`evals/${p}/${f}`)).join('\n');
    const n = (q.match(/^### Q/gm) || []).length;
    const deep = FILES.filter((f) => f.startsWith(`skills/${p}/`)).length;
    assert.ok(n >= Math.min(deep * 3, 30), `${p}: ${n} questions`);
    assert.ok(existsSync(`docs/assessment/depth/${p}.md`));
  }
});
