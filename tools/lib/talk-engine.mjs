// The engine's talk clock, for the reads of the tools road that cannot
// wait. It is loaded at the first read, never at import: a tool started
// without tsx may import a file that never reads a talk.
import { createRequire } from 'node:module';

const load = createRequire(import.meta.url);

export const talkCalls = () =>
  load('../../packages/engine/src/marketing/talk-calls.ts');
