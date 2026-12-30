// Scripted seats of the floor-guidelines command for the held-talk tests
// (`--members`). The checker refuses one guideline once and says nothing
// from its call number `QUIET` on; nothing is paid.
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '../..');
const TESTS = path.join(REPO, 'packages/marketing/tests/marketing');
(globalThis as { __dirname?: string }).__dirname = TESTS;
const kit = await import('../../packages/marketing/tests/marketing/'
  + 'floor-guide-kit.ts');

export const root = () => kit.floorRoot();

export function floorSeats() {
  const sites = kit.studyOf(process.env.FG_ROOT!).sites;
  return { writer: kit.writerOn(() => JSON.stringify(kit.goodDraft(sites))),
    checker: kit.checkerOn((n: number, k: { prompt: string }) =>
      n >= Number(process.env.QUIET) ? ''
        : kit.verdicts(k.prompt, k.prompt.includes('general-colour')
          ? { 'general-type': 'no site shows that size' } : {})),
    ruler: kit.rulerOn() };
}
