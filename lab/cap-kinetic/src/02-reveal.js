import { autoSplit } from './lib/split.js';
import { revealLines, revealOnView } from './lib/reveal.js';
import { makeMarquee } from './lib/marquee.js';
import { startLoop } from './lib/loop.js';
import { ready } from './lib/env.js';

const $$ = (s) => [...document.querySelectorAll(s)];

ready(() => {
  let first = true;
  autoSplit(document.getElementById('h1'), (lines) => {
    if (first) revealLines(lines, { delay: 0.15 });
    first = false;
  });
  const seen = new WeakSet();
  for (const node of [document.getElementById('p1'), ...$$('.split')]) {
    autoSplit(node, (lines) => {
      if (!seen.has(node)) revealOnView(node, lines);
      seen.add(node);
    });
  }
  const step = makeMarquee($$('.row'));
  startLoop((dt, velocity) => step(dt, velocity));
});
