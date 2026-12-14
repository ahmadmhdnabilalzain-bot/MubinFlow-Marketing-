#!/usr/bin/env node
// Net Promoter score from 0 to 10 answers: promoters (9, 10) minus
// detractors (0 to 6), as a percentage of valid answers.
import { fileURLToPath } from 'node:url';

export function npsScore(answers) {
  const valid = answers.filter(
    (a) => Number.isInteger(a) && a >= 0 && a <= 10);
  const n = valid.length;
  const promoters = valid.filter((a) => a >= 9).length;
  const passives = valid.filter((a) => a === 7 || a === 8).length;
  const detractors = valid.filter((a) => a <= 6).length;
  const score = n === 0 ? null :
    Math.round(((promoters - detractors) / n) * 100);
  return { n, promoters, passives, detractors, score,
    margin: marginOfError(promoters, detractors, n),
    rejected: answers.length - n, small: n < 10 };
}

// 95 per cent margin of error of the score, in points. The score is
// promoters minus detractors, so with shares p and d the variance of
// one answer is p + d - (p - d)^2 and the standard error is
// sqrt(variance / n). Returns null when there are no answers.
export function marginOfError(promoters, detractors, n) {
  if (n === 0) return null;
  const p = promoters / n;
  const d = detractors / n;
  const variance = p + d - (p - d) ** 2;
  return Math.round(1.96 * Math.sqrt(variance / n) * 100);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = npsScore(process.argv.slice(2).map(Number));
  console.log(`n=${r.n} promoters=${r.promoters} passives=${r.passives} ` +
    `detractors=${r.detractors} score=${r.score} ` +
    `margin=+/-${r.margin}` +
    (r.small ? ' (under 10 answers: read the comments, not the score)' : ''));
}
