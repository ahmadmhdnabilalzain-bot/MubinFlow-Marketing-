import { autoSplit } from './lib/split.js';
import { revealOnView } from './lib/reveal.js';
import { makeMarquee } from './lib/marquee.js';
import { startLoop } from './lib/loop.js';
import { ready, reduced } from './lib/env.js';
import { typeWall } from './wall.js';

const $$ = (s) => [...document.querySelectorAll(s)];

ready(() => {
  const lens = typeWall(document.getElementById('wall'), reduced);
  const seen = new WeakSet();
  const targets = [document.getElementById('h1'),
    document.getElementById('p1'), ...$$('.split')];
  for (const node of targets) {
    autoSplit(node, (lines) => {
      if (!seen.has(node)) revealOnView(node, lines);
      seen.add(node);
    });
  }
  const step = makeMarquee($$('.row'));
  startLoop((dt, velocity, t) => {
    lens(t);
    step(dt, velocity);
  });
});
