// The small core of a client talk. A reply does not carry the whole
// pool (every client would pay for it in money and in waiting): it
// carries the rules that bind a reply and the role's pack list, and
// reads a page by search when the talk needs one.
import fs from 'node:fs';
import path from 'node:path';
import { bindingPage } from './rule-binding.mjs';

const PAGE = 'docs/standards/talk-rules.md';
const TALK_STEPS = new Set(['intake-chat']);

export const isTalk = (step) => TALK_STEPS.has(String(step ?? ''));

export const talkPrefix = (root) => [
  fs.readFileSync(path.join(root, PAGE), 'utf8'), bindingPage(root), '',
].join('\n');
