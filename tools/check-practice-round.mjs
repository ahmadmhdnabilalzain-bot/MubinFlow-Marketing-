#!/usr/bin/env node
// The release check of the interview: exit 1 unless the module may take
// real clients. Run with `npm run release:intake`.
import { fileURLToPath } from 'node:url';
import {
  interviewFingerprint, readFiled, roundProblems,
} from './lib/practice-gate.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { clients, round } = readFiled(root);
const problems = roundProblems(round, interviewFingerprint(root),
  clients.filter((c) => c.kept).map((c) => c.client.id));
if (problems.length > 0) {
  console.error('The module may not take real clients:');
  for (const p of problems) console.error(`- ${p}`);
  process.exit(1);
}
console.log('practice round passed: the module may take real clients');
