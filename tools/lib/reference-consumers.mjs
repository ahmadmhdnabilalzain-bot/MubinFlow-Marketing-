// LEDGER 4ny: every entry point that judges or makes a piece is listed
// in org/reference-consumers.json and calls the ensure-references
// function before it acts. These two checks fail when one does not, or
// when a new judging or making export is missing from the list.
import fs from 'node:fs';
import path from 'node:path';

const NEEDS = ['pack', 'guidelines', 'evidence', 'pictures', 'files'];
const EXPANDS = { sentNeeds: ['pictures', 'files'],
  evidencePictures: ['pictures'] };
const CALLS = ['ensureReferences', 'marketingEnsureReferences'];
const FUNC = (name) => new RegExp(
  `export\\s+(?:async\\s+)?function\\s+${name}\\s*\\(`);

/** Text from `open` (an opening bracket) to its closing one. */
function balanced(text, open) {
  const close = { '(': ')', '{': '}' }[text[open]];
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === text[open]) depth++;
    else if (text[i] === close && --depth === 0) return [open, i];
  }
  return null;
}

/** The body of an exported function, or null when it is not there. */
export function bodyOf(src, name) {
  const m = FUNC(name).exec(src);
  if (!m) return null;
  const args = balanced(src, m.index + m[0].length - 1);
  if (!args) return null;
  const at = src.indexOf('{', args[1]);
  const body = at < 0 ? null : balanced(src, at);
  return body ? src.slice(body[0], body[1] + 1) : null;
}

/** The call's argument text and where it starts in the body. */
function callIn(body, names) {
  for (const n of names) {
    const m = new RegExp(`\\b${n}\\(`).exec(body);
    if (!m) continue;
    const span = balanced(body, m.index + m[0].length - 1);
    return { at: m.index, text: body.slice(m.index, span?.[1] ?? m.index) };
  }
  return null;
}

const needsOf = (text) => new Set(NEEDS.filter((n) => new RegExp(
  `\\b${n}\\b`).test(text)).concat(Object.entries(EXPANDS)
  .filter(([k]) => text.includes(k)).flatMap(([, v]) => v)));

/** Why one listed consumer does not call the function before acting. */
export function consumerProblems(c, src) {
  const at = `${c.path} ${c.export}`;
  if (src === null) return [`${at}: no such file`];
  const body = bodyOf(src, c.export);
  if (body === null) return [`${at}: no such exported function`];
  const call = callIn(body, [c.call]);
  if (!CALLS.includes(c.call)) return [`${at}: unknown call ${c.call}`];
  if (!call) return [`${at}: does not call ${c.call} before acting`];
  const out = [];
  for (const t of c.before ?? []) {
    const i = body.indexOf(t);
    if (i < 0) out.push(`${at}: acts through ${t}, which is not there`);
    else if (i < call.at) out.push(`${at}: ${t} comes before ${c.call}`);
  }
  const got = needsOf(call.text);
  for (const n of c.needs) {
    if (!got.has(n)) out.push(`${at}: lists need ${n}, call has none`);
  }
  for (const n of got) {
    if (!c.needs.includes(n)) out.push(`${at}: call needs ${n}, not listed`);
  }
  return out;
}

/** Problems of every listed consumer, read from `root`. */
export function listProblems(list, root) {
  return list.consumers.flatMap((c) => {
    const f = path.join(root, c.path);
    return consumerProblems(c, fs.existsSync(f)
      ? fs.readFileSync(f, 'utf8') : null);
  });
}

const PAID = new RegExp('\\b(?:claudeAsk|gatedCommand|nb3Body)\\(|'
  + '\\bmarketing(?:Floor|Visual|EffectPair)Judge\\(');
const JUDGING = new RegExp('^export\\s+(?:async\\s+)?function\\s+'
  + '(marketing\\w*(?:Judge|FinalApproval|FileVisualVerdict|'
  + 'FileFloorVerdict))\\b', 'gm');
const SERVICES = 'packages/marketing/src/marketing/services';

/** Files that judge or make a piece and are not in the list: a tool
 * with a paid or judging call, a package judge, gate or approval. */
export function scanProblems(list, root) {
  const listed = new Set(list.consumers.map((c) => `${c.path} ${c.export}`));
  const paths = new Set(list.consumers.map((c) => c.path));
  for (const e of list.exempt ?? []) {
    listed.add(`${e.path} ${e.export}`);
    paths.add(e.path); // an exempt tool is accounted for, as a service is
  }
  const out = [];
  for (const f of fs.readdirSync(path.join(root, 'tools'))) {
    if (!f.endsWith('.mjs') || f.endsWith('.test.mjs')) continue;
    const src = fs.readFileSync(path.join(root, 'tools', f), 'utf8');
    if (PAID.test(src) && !paths.has(`tools/${f}`)) {
      out.push(`tools/${f}: makes or judges with a model and is not in `
        + 'org/reference-consumers.json');
    }
  }
  for (const f of fs.readdirSync(path.join(root, SERVICES))) {
    if (!f.endsWith('.ts')) continue;
    const src = fs.readFileSync(path.join(root, SERVICES, f), 'utf8');
    for (const m of src.matchAll(JUDGING)) {
      if (!listed.has(`${SERVICES}/${f} ${m[1]}`)) {
        out.push(`${SERVICES}/${f}: ${m[1]} judges or approves and is `
          + 'not in org/reference-consumers.json');
      }
    }
  }
  return out;
}
