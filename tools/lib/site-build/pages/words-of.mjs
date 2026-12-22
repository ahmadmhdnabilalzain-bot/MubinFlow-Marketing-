// One section's words as tags, in their order, list items gathered.
import { tagOf } from '../html.mjs';

export function wordsOf(nodes) {
  const out = [];
  nodes.forEach((n, i) => {
    if (n.k !== 'li') out.push(tagOf(n));
    else if (nodes[i - 1]?.k !== 'li') {
      const run = nodes.slice(i);
      const end = run.findIndex((x) => x.k !== 'li');
      out.push(`<ul>${run.slice(0, end < 0 ? run.length : end)
        .map((x) => tagOf(x)).join('')}</ul>`);
    }
  });
  return out.join('\n');
}
