// Reads org/lifecycle/ and org/release-policy/, one file per owner.
import fs from 'node:fs';
import path from 'node:path';

function readDir(dir) {
  if (!fs.existsSync(dir)) {
    return { files: new Map(), bad: [`${path.basename(dir)}: missing`] };
  }
  const files = new Map();
  const bad = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    try {
      files.set(f.slice(0, -5),
        JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
    } catch (err) {
      bad.push(`${path.basename(dir)}/${f}: ${err.message}`);
    }
  }
  return { files, bad };
}

export function loadLifecycle(root, org) {
  const { files, bad } = readDir(path.join(root, 'org', 'lifecycle'));
  const stages = [...org.stages, ...org.supportStages].map((s) => s.id);
  const out = { artifacts: {}, order: {} };
  const problems = [...bad];
  for (const s of stages.filter((x) => !files.has(x))) {
    problems.push(`lifecycle/${s}.json: missing`);
  }
  for (const [name, f] of files) {
    if (!stages.includes(name)) problems.push(`lifecycle/${name}.json: ` +
      'not a stage');
    out.order[name] = f.order;
    for (const [id, e] of Object.entries(f.artifacts ?? {})) {
      if (Object.hasOwn(out.artifacts, id)) {
        problems.push(`lifecycle/${name}.json: artifact ${id} is twice`);
      }
      out.artifacts[id] = e;
    }
  }
  return { data: out, problems };
}

function ownerProblems(name, f, agents) {
  const at = `release-policy/${name}.json`;
  const out = [];
  const owner = f.agent ?? name;
  if (owner !== name) out.push(`${at}: agent "${owner}" differs from name`);
  for (const c of f.classes ?? []) {
    if (c.owner !== name) out.push(`${at}: class ${c.id} owner is ${c.owner}`);
  }
  if (name !== 'all' && !agents.has(name) && !['standing', 'never']
    .includes(name)) out.push(`${at}: "${name}" is not an agent`);
  return out;
}

export function loadRelease(root, agents) {
  const { files, bad } = readDir(path.join(root, 'org', 'release-policy'));
  const out = { default: files.get('standing')?.default, classes: [],
    standingReleases: files.get('standing')?.standingReleases ?? [],
    never: files.get('never')?.never ?? [] };
  const problems = [...bad];
  for (const a of [...agents, 'all', 'standing', 'never']
    .filter((x) => !files.has(x))) problems.push(`release-policy/${a}.json: ` +
    'missing');
  for (const [name, f] of files) {
    problems.push(...ownerProblems(name, f, agents));
    out.classes.push(...(f.classes ?? []));
  }
  return { data: out, problems };
}
