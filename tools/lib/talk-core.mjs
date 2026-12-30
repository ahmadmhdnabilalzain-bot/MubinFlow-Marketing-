// The small core of a client talk: the rules that bind a reply.
import fs from 'node:fs';
import path from 'node:path';
import { bindingPage } from './rule-binding.mjs';

const PAGE = 'docs/standards/talk-rules.md';
const TALK_STEPS = new Set(['intake-chat']);

export const isTalk = (step) => TALK_STEPS.has(String(step ?? ''));

export const talkPrefix = (root) => [
  fs.readFileSync(path.join(root, PAGE), 'utf8'), bindingPage(root), '',
].join('\n');
