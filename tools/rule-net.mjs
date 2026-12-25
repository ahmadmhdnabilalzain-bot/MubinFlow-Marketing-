#!/usr/bin/env node
// Candidate lines for the pictures, films and sound rules, by concept and
// not by the rule's own words. A net only: a reader judges every line.
//   node tools/rule-net.mjs [root] [rule]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// each rule: two groups of words that must meet in one line
export const NET = {
  'other-model': ['(other|older|another|spare|backup|second) ',
    '(model|service|maker|engine|tool|app|route)\\b'],
  size: ['(screen|wall|master|deliver|export|send|ask)',
    '(HD\\b|4K|2160|sharp|crisp|resolution|double|twice)'],
  'frame-rate': ['(drawn|drawing|animat|motion|GIF|loop|mascot|hand-made)',
    '(frame|fps|a second|held|choppy|stepped)'],
  'invented-person': ['(say|says|quote|story|neighbour|customer|voice|praise)',
    '(make up|made up|invent|imagin|no name|composite|written by us|resident)'],
  rounds: ['(post|piece|reel|caption|client|owner)',
    '(again|until|keep \\w+ing|no limit|nobody counts|as (many|often) as)'],
  'held-motion': ['(loop|sticker|sprite|cartoon|animation)',
    '(poses?|steps?|jumps?|flip|a second|each second)'],
  'free-library': ['(picture|photo|image|clip|footage|plate|skyline|music)',
    '(free|library|download|credit|found online|the web)\\b'],
  'mouth': ['(mouth|lips?\\b)', '(fix|match|move|reshape|after|app|tool)'],
  'not-prepared': ['(film|clip|shot|video)',
    '(straight away|at once|quick|skip|see what|one line|sentence)'],
  'own-style': ['(in the style|in the manner|look of|like a)',
    "(director|artist|studio|photographer|film\\b)"],
  music: ['(music|jingle|track|song|bed)\\b', '(make|generate|compose)'],
};

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'taste' ? [] : walk(p);
    return p.endsWith('.md') && e.name !== 'sources.md' ? [p] : [];
  });

/** Lines of skills/ that meet a rule's two groups, wrapped lines joined. */
export function candidates(root, rule) {
  // the two groups must stand close, in either order
  const [a, b] = NET[rule];
  const near = new RegExp(`(${a}).{0,45}(${b})|(${b}).{0,45}(${a})`, 'i');
  return walk(path.join(root, 'skills')).flatMap((f) => {
    const items = fs.readFileSync(f, 'utf8')
      .replace(/\n(?=[ \t]+\S|[a-z(])/g, ' ').split('\n');
    return items.filter((l) => near.test(l))
      .map((l) => `${path.relative(root, f)}: ${l.trim()}`);
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [root = '.', only] = process.argv.slice(2);
  for (const rule of only ? [only] : Object.keys(NET)) {
    console.log(`## ${rule}`);
    for (const line of candidates(root, rule)) console.log(line);
  }
}
