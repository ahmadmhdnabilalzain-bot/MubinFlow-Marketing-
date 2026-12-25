// A whole-site build with no browser and no model, for the tests of its
// money rules: scripted seats, and `qa(name, n)` answers for the gates.
import fs from 'node:fs';
import path from 'node:path';
import { workCache } from './site-build/work-cache.mjs';
import { SCREENS, standInAsk } from './site-build-fixture.mjs';
import { clearSite, standInOrder } from './site-build-standin.mjs';

/** A build with no browser: `qa(file, n)` answers for the page gates. */
export function setup(dir, { qa = () => [], held = false, log = [],
  heldUnit = () => held } = {}) {
  const { order, deps } = standInOrder(dir);
  const out = path.join(dir, 'build');
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  const shots = SCREENS.map((id) => path.join(order.screensDir, `${id}.webp`));
  const files = [path.join(deps.brandDir, 'mubinflow-wordmark-paper.svg'),
    ...shots].map((f) => {
    const to = `assets/${path.basename(f)}`;
    fs.copyFileSync(f, path.join(out, to));
    return { file: f, to };
  });
  const concept = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
    'website-concept.json'), 'utf8')).body.landingConcepts[0];
  const answer = standInAsk();
  const calls = {};
  const ask = async ({ unit, task, draft }) => {
    log.push({ unit, task, draft });
    calls[unit] = (calls[unit] ?? 0) + 1;
    const { text } = await answer({ unit });
    return heldUnit(unit, calls[unit])
      ? { draft: draft ?? text, held: true, costUsd: draft ? 0 : 1 }
      : { content: text, costUsd: 1 };
  };
  const seen = {};
  const seenAt = (file) => path.relative(out, file);
  return { order, concept, files, out, ask, brand: 'MubinFlow', hero: null,
    cache: workCache(path.join(dir, 'site-work')), board: [], harden: false,
    siteLook: clearSite,
    check: () => [], textCheck: () => [], layout: async () =>
      ({ faults: new Map(), lab: new Map() }),
    qa: async (file) => {
      const name = path.basename(file);
      seen[seenAt(file)] = (seen[seenAt(file)] ?? 0) + 1;
      return qa(name, seen[seenAt(file)]);
    } };
}
