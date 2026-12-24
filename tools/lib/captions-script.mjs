// The captions' words are the approved script's; a transcription of the
// voice gives only when each is said. The two are lined up word by word
// (fewest edits): a script word takes the time of the word heard for
// it, one not heard is fitted between its neighbours, and every word
// that differs is a finding. Free; nothing judges how it sounds.

// the transcription writes small numbers as digits
const NUMBERS = ('zero one two three four five six seven eight nine ten '
  + 'eleven twelve').split(' ');

const bare = (w) => {
  const x = w.toLowerCase().normalize('NFKD')
    .replace(/[\p{M}\p{P}\p{S}ـ]/gu, '');
  return NUMBERS.includes(x) ? String(NUMBERS.indexOf(x)) : x;
};

/** For each script word the index of the heard word on it (or -1), and
 * the findings. */
function lineUp(said, heard) {
  const n = said.length, m = heard.length;
  const cost = Array.from({ length: n + 1 }, (_r, i) => Array.from(
    { length: m + 1 }, (_c, j) => (i === 0 ? j : j === 0 ? i : 0)));
  const same = (i, j) => bare(said[i - 1]) === bare(heard[j - 1].text);
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      cost[i][j] = Math.min(cost[i - 1][j - 1] + (same(i, j) ? 0 : 1),
        cost[i - 1][j] + 1, cost[i][j - 1] + 1);
    }
  }
  const on = Array(n).fill(-1), findings = [];
  const plain = (w) => w.replace(/^\p{P}+|\p{P}+$/gu, '');
  for (let i = n, j = m; i > 0 || j > 0;) {
    if (i && j && cost[i][j] === cost[i - 1][j - 1] + (same(i, j) ? 0 : 1)) {
      if (!same(i, j)) findings.unshift({ script: plain(said[i - 1]),
        heard: plain(heard[j - 1].text) });
      on[--i] = --j;
    } else if (i && cost[i][j] === cost[i - 1][j] + 1) {
      findings.unshift({ script: plain(said[--i]), heard: '' });
    } else {
      findings.unshift({ script: '', heard: plain(heard[--j].text) });
    }
  }
  return { on, findings };
}

/** `script`: the approved line; `heard`: [{ text, start, end }]. Returns
 * { words: [{ text, start, end }], findings: [{ script, heard }] }. */
export function scriptWords(script, heard) {
  const said = String(script).trim().split(/\s+/);
  const { on, findings } = lineUp(said, heard);
  const words = said.map((word, i) => (on[i] < 0 ? { text: word }
    : { text: word, start: heard[on[i]].start, end: heard[on[i]].end }));
  for (let i = 0; i < words.length; i++) {
    if (words[i].start !== undefined) continue;
    let j = i;
    while (j < words.length && words[j].start === undefined) j++;
    const from = i ? words[i - 1].end : heard[0]?.start ?? 0;
    const to = j < words.length ? words[j].start
      : Math.max(from, heard.at(-1)?.end ?? from);
    const step = (to - from) / (j - i);
    for (let k = i; k < j; k++) Object.assign(words[k], {
      start: from + step * (k - i), end: from + step * (k - i + 1) });
  }
  return { words, findings };
}
