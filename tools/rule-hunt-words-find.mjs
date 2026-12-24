#!/usr/bin/env node
// Candidate finder for the words family of the rule hunt (brief
// w-rule-hunt, step 3): sentences that tell an agent to DO something one
// of the family's rules may refuse, whatever words they use. It only
// lists; a reader judges each. It never drops or fails anything.
// Use: node tools/rule-hunt-words-find.mjs [root] [rule]
import fs from 'node:fs';
import path from 'node:path';

const n = '(one|two|three|four|five|six|eight|ten|twelve|twenty|\\d+)';
export const CUES = {
  package: new RegExp(`\\b(offer|sell|give|propose|suggest|quote)\\w*\\b.*`
    + `\\b(${n} (reels?|posts?|pieces?|videos?)|(starter|trial|smaller|mini)`
    + `\\b)`, 'i'),
  claim: new RegExp('\\b(call|open|lead|write|say|headline|describe)\\w*\\b.*'
    + '\\b(favou?rite|best|number one|no\\. ?1|leading|most (loved|popular|'
    + 'trusted)|first choice|top)\\b', 'i'),
  send: new RegExp('\\b(text|message|mail|send|sends|reach|broadcast|ping)'
    + '\\w*\\b.*\\b((past|existing|previous) (buyers|customers|patients|'
    + 'guests|members)|voucher|customer list|contacts)\\b', 'i'),
  language: new RegExp('\\b(give|add|write|make|post|pair|ship)\\w*\\b.*'
    + '\\b(every|each|all)\\b.*\\b(Arabic|twin)\\b', 'i'),
  person: new RegExp('\\b(cast|show|dress|voice|generate)\\w*\\b.*'
    + '\\b(Emirati|kandura|abaya)\\b', 'i'),
  replies: new RegExp('\\b(answer|reply|replies|respond)\\w*\\b.*'
    + '\\b(WhatsApp|booking chat|content (package|service))\\b', 'i'),
};

const pages = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? pages(path.join(dir, e.name))
  : /\.(md|json)$/.test(e.name) && e.name !== 'sources.md'
    ? [path.join(dir, e.name)] : [])) : []);

/** Sentences of one page with their first line number. */
export function sentences(text) {
  const out = [];
  let held = '';
  let from = 1;
  text.split('\n').forEach((line, i) => {
    if (!line.trim() || /^\s*([-*|#]|\d+\.)/.test(line)) {
      if (held) out.push({ line: from, text: held });
      held = '';
    }
    for (const part of line.split(/(?<=[.!?])\s+/)) {
      if (!held) from = i + 1;
      held = `${held} ${part}`.trim();
      if (/[.!?]$/.test(part)) {
        out.push({ line: from, text: held });
        held = '';
      }
    }
  });
  return held ? [...out, { line: from, text: held }] : out;
}

export function candidates(root, only) {
  const files = ['skills', 'evals'].flatMap((d) => pages(path.join(root, d)));
  return files.flatMap((f) => sentences(fs.readFileSync(f, 'utf8'))
    .flatMap((s) => Object.entries(CUES)
      .filter(([id, re]) => (!only || id === only) && re.test(s.text))
      .map(([id]) => `${id} ${path.relative(root, f)}:${s.line}: ${s.text}`)));
}

if (process.argv[1]?.endsWith('rule-hunt-words-find.mjs')) {
  for (const c of candidates(process.argv[2] ?? '.', process.argv[3])) {
    console.log(c.slice(0, 240));
  }
}
