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
    rejected: answers.length - n, small: n < 10 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = npsScore(process.argv.slice(2).map(Number));
  console.log(`n=${r.n} promoters=${r.promoters} passives=${r.passives} ` +
    `detractors=${r.detractors} score=${r.score}` +
    (r.small ? ' (under 10 answers: read the comments, not the score)' : ''));
}
