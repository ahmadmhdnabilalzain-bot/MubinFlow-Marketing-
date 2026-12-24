// LEDGER 4pt: the register of agent mistakes, org/mistakes-of-agents.json.
// Every entry is fixed in code and proven by a test that names it; an
// entry of kind client-correction is a note with a reason and no fix.
import fs from 'node:fs';
import path from 'node:path';

/** A text may be given as pieces, joined with nothing. */
const join = (v) => Array.isArray(v) ? v.join('') : v;
const text = (v) => typeof join(v) === 'string' && join(v).trim() !== '';
const read = (root, p) => {
  try { return fs.readFileSync(path.join(root, p), 'utf8'); }
  catch { return null; }
};

/** Whether a name is an agent: the lead, or a pack of skills/. */
const isAgent = (root, name) => name === 'lead'
  || fs.existsSync(path.join(root, 'skills', name));

/** What is wrong with the list, as words; empty when it is sound. */
export function mistakeProblems(list, root) {
  const out = [];
  const seen = new Set();
  for (const m of list.mistakes ?? []) {
    const at = (s) => out.push(`${m.id ?? '(no id)'}: ${s}`);
    if (!text(m.id)) at('no id');
    if (seen.has(m.id)) at('id used twice');
    seen.add(m.id);
    for (const k of ['order', 'agent', 'what']) {
      if (!text(m[k])) at(`no ${k}`);
    }
    for (const a of text(m.agent) ? join(m.agent).split(',') : []) {
      if (!isAgent(root, a.trim())) at(`no agent called ${a.trim()}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(m.seen ?? '')) at('seen is not a date');
    if (text(m.what) && /\n/.test(join(m.what))) at('what is not one line');
    if (m.kind === 'client-correction') {
      if (!text(m.why)) at('a client-correction needs a why');
      continue;
    }
    if (m.kind !== undefined) at(`unknown kind ${m.kind}`);
    if (!Array.isArray(m.fix) || m.fix.length === 0) at('no fix');
    for (const [i, f] of (m.fix ?? []).entries()) {
      if (m.fix.indexOf(f) !== i) at(`fix file ${f} listed twice`);
      if (read(root, f) === null) at(`fix file ${f} does not exist`);
    }
    const t = m.test;
    if (!t || !text(t.file) || !text(t.name)) { at('no test'); continue; }
    const file = join(t.file); const name = join(t.name);
    const src = read(root, file);
    if (src === null) { at(`test file ${file} does not exist`); continue; }
    if (!src.includes(String(m.id))) at(`${file} does not mention ${m.id}`);
    if (!src.split('\n').some((l) => l.includes(name))) {
      at(`${file} has no test line "${name}"`);
    }
  }
  return out;
}
