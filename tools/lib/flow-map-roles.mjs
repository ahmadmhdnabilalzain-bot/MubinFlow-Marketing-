// Reads one role's model, packs and rules files from the code
// (agents/<role>/agent.md, skills/<pack>/), for tools/flow-map.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { loadPacks } from './config.mjs';
import { validatePack } from './pack.mjs';
import { RULE_FOLDERS, RULE_NAME, WEBSITE_GUIDE } from './flow-map-spec.mjs';

/** The model of a role as the runtime table gives it (org/runtime.json,
 * which the agent files are generated from); the agent file only when
 * the table has no row. */
export function modelOf(root, role) {
  const f = path.join(root, 'org', 'runtime.json');
  const table = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
    .models ?? {} : {};
  return table[role] ?? agentHeader(root, role).model;
}

/** The model and pack ids in the header of agents/<role>/agent.md. */
export function agentHeader(root, role) {
  const file = path.join(root, 'agents', role, 'agent.md');
  if (!fs.existsSync(file)) return { model: null, skills: [], file: null };
  const head = fs.readFileSync(file, 'utf8').split('\n').slice(0, 80);
  const model = head.find((l) => l.startsWith('model:'))
    ?.slice(6).trim() ?? null;
  const at = head.findIndex((l) => l.startsWith('skills:'));
  const skills = [];
  for (const l of head.slice(at + 1)) {
    const m = /^\s+-\s+"?\.\.\/\.\.\/skills\/([^"\s]+)"?\s*$/.exec(l);
    if (!m) break;
    skills.push(m[1]);
  }
  return { model, skills, file: path.relative(root, file) };
}

function mdFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return mdFiles(p);
    return e.name.endsWith('.md') ? [p] : [];
  });
}

/** Rules files of a pack folder: counts by folder, and files by name
 * (paths inside the pack). */
export function rulesOf(dir) {
  const out = {};
  for (const f of RULE_FOLDERS) {
    out[f] = mdFiles(path.join(dir, f)).length;
  }
  const inPack = (p) => path.relative(dir, p).split(path.sep).join('/');
  const named = mdFiles(dir).filter((p) => RULE_NAME.test(path.basename(p)))
    .map(inPack).sort();
  out.named = { count: named.length, files: named };
  return out;
}

/** One pack: its folder, validate-pack result and rules files. A pack
 * not listed in org/packs.json cannot be validated and says so. */
export function packInfo(root, id, packs) {
  const dir = path.join(root, 'skills', id);
  const base = { id, path: `skills/${id}` };
  if (!fs.existsSync(dir)) return { ...base, exists: false,
    validation: 'missing' };
  const rules = rulesOf(dir);
  if (!Object.hasOwn(packs, id)) return { ...base, exists: true,
    validation: 'not-in-packs-json', rules };
  const r = validatePack({ root, packDir: dir, packs });
  return { ...base, exists: true, validation: r.result, rules };
}

/** A role's model and the ids of its packs; each pack is read once
 * into cache.packs. */
export function roleInfo(root, role, cache) {
  const known = cache.known ??= loadPacks(root);
  const h = agentHeader(root, role);
  for (const id of h.skills) {
    cache.packs[id] ??= packInfo(root, id, known);
  }
  return { agentFile: h.file, model: modelOf(root, role), packs: h.skills,
    websiteGuide: h.skills.includes(WEBSITE_GUIDE)
      && fs.existsSync(path.join(root, 'skills', WEBSITE_GUIDE)) };
}

/** Does the role's agent file list the shared website pack, and does
 * the pack exist? */
export function carriesGuide(root, role) {
  return agentHeader(root, role).skills.includes(WEBSITE_GUIDE)
    && fs.existsSync(path.join(root, 'skills', WEBSITE_GUIDE));
}
