// Check `words`: no agent releases anything (hand-offs standard, s.1).
import { problem, unfenced } from './util.mjs';

const TITLES = 'account manager|operations manager|creative director'
  + '|managing director|performance lead|project manager'
  + '|marketing strategist|strategist|marketing analyst|analyst'
  + '|copywriter|graphic designer|designer|social media manager'
  + '|seo specialist|ppc specialist|cro specialist|conversion specialist'
  + '|film editor|web developer|developer|specialist|agent';

// Add a pattern here to ban another phrase.
export const BANNED = [
  new RegExp(`(${TITLES}) releases`, 'i'),
  new RegExp(`released by the (${TITLES})`, 'i'),
];

export function checkWords(ctx) {
  return ctx.md.flatMap((f) => unfenced(f.lines).flatMap(({ n, text }) => {
    const re = BANNED.find((r) => r.test(text));
    if (!re) return [];
    return [problem('words', ctx.show(f.rel), n,
      `agents do not release: matches ${re}`)];
  }));
}
