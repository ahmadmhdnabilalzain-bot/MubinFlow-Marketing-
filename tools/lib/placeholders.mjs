// Check `placeholders`: no exemptions, fenced code included.
import { problem } from './util.mjs';

const PATTERNS = [
  [/\b(?:TODO|TBD)\b/i, 'placeholder word'],
  [/lorem ipsum/i, 'lorem ipsum text'],
  [/\[insert/i, '"[insert" placeholder'],
  [/<placeholder/i, '"<placeholder" marker'],
];

function scan(files, show) {
  const out = [];
  for (const f of files) {
    f.lines.forEach((text, i) => {
      for (const [re, what] of PATTERNS) {
        if (re.test(text)) {
          out.push(problem('placeholders', show(f.rel), i + 1, what));
        }
      }
    });
  }
  return out;
}

export function checkPlaceholders(ctx) {
  return [
    ...scan(ctx.md, ctx.show),
    ...scan(ctx.evals.files, ctx.showEval),
  ];
}
