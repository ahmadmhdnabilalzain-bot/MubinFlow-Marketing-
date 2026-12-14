// Turn the pack's five finding levels into an MQM-style penalty.
// Weights follow the MQM study [S10006]: Minor 1, Major 5, minor
// punctuation 0.1, non-translation 25. Level 1 blocks whatever the sum.
// Usage: node mqm-score.mjs <words> <level>[:kind] ...
export const WEIGHTS = { major: 5, minor: 1, punctuation: 0.1, nontrans: 25 };

export function weigh({ level, kind }) {
  if (![1, 2, 3, 4, 5].includes(level)) {
    throw new Error(`bad level ${level}`);
  }
  if (kind === 'nontranslation') return WEIGHTS.nontrans;
  if (level === 5) return 0;
  if (level === 4) {
    return kind === 'punctuation' ? WEIGHTS.punctuation : WEIGHTS.minor;
  }
  return WEIGHTS.major;
}

export function score(findings, words, { limit = null } = {}) {
  if (!Number.isFinite(words) || words <= 0) {
    throw new Error('words must be > 0');
  }
  const total = findings.reduce((s, f) => s + weigh(f), 0);
  const per1000 = Math.round((total / words) * 10000) / 10;
  const blocked = findings.some((f) => f.level === 1);
  const over = limit !== null && per1000 > limit;
  return { total, per1000, blocked, over, pass: !blocked && !over };
}

if (process.argv[1] && process.argv[1].endsWith('mqm-score.mjs')) {
  const [words, ...rest] = process.argv.slice(2);
  const findings = rest.map((a) => {
    const [l, kind] = a.split(':');
    return { level: Number(l), kind };
  });
  console.log(JSON.stringify(score(findings, Number(words))));
}
