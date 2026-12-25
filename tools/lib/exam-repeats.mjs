// No two questions in one exam file are the same or nearly so.
// Measure: the set of words of each question and of each key, common words
// dropped; overlap = shared words / all words of the pair (Jaccard).
// Near: question overlap at least 0.45, or question 0.25 and key 0.40.
import fs from 'node:fs';

const STOP = new Set(('a an the is are do does you your we our of to in on '
  + 'for and or it what which how why with that this be by at as not no '
  + 'before after when who may must can say says').split(' '));
const HEAD = new RegExp('^((?:[A-Za-z0-9]+-)?[A-Za-z]{0,3}\\d+[a-z]?)[.:]?\\s*'
  + '(?:[([](?:basic|core|expert|selection|senior)[^)\\]]*[)\\]])*'
  + '[.:]?\\s*(.*)$');
const LEVEL = /^\s*(?:- )?level: *\w+[.,]? *(?:selection[.:] *)?/gim;
const KEY = new RegExp('^(?:- )?(?:\\*\\*)?(?:expected|key|answer)\\b|'
  + '^(?:- )?(?:file|kind):? ', 'im');

const words = (s) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const bag = (s) => new Set(words(s).filter((w) => !STOP.has(w)));
export const overlap = (a, b) => {
  const n = [...a].filter((x) => b.has(x)).length;
  return n / (a.size + b.size - n || 1);
};

export function questions(text) {
  return text.split(/^### /m).slice(1).map((block) => {
    const [first, ...more] = block.split('\n');
    const h = first.match(HEAD);
    const body = ((h ? `${h[2]}\n` : '') + more.join('\n'))
      .replace(LEVEL, '');
    const q = body.split(KEY)[0];
    const key = body.slice(q.length).replace(/File:[^]*$/, '');
    return { id: h ? h[1] : first.trim(), q: bag(q), key: bag(key) };
  });
}

export const near = (a, b) => {
  const q = overlap(a.q, b.q);
  return q >= 0.45 || (q >= 0.25 && overlap(a.key, b.key) >= 0.4);
};

export function repeats(text) {
  const all = questions(text);
  return all.flatMap((a, i) => all.slice(i + 1)
    .filter((b) => near(a, b)).map((b) => `${a.id}~${b.id}`));
}

export function allRepeats(dir = 'evals') {
  return fs.readdirSync(dir, { recursive: true })
    .filter((f) => /questions[^/]*\.md$/.test(f)).sort()
    .flatMap((f) => repeats(fs.readFileSync(`${dir}/${f}`, 'utf8'))
      .map((p) => `${f} ${p}`));
}
