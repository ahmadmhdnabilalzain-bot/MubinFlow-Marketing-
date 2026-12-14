import { WIDTH } from './build-yaml.mjs';

// Wraps text at WIDTH; `first` starts line one, `rest` the others.
export function wrap(text, first, rest = ' '.repeat(first.length)) {
  const lines = [];
  let cur = first;
  for (const word of text.split(' ')) {
    const blank = cur.trim() === '' || cur.endsWith('- ');
    if (!blank && cur.length + 1 + word.length > WIDTH) {
      lines.push(cur);
      cur = rest + word;
    } else cur += (blank ? '' : ' ') + word;
  }
  lines.push(cur);
  return lines;
}
