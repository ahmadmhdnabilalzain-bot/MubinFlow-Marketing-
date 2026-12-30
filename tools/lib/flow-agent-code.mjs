// The agents of a node, read from the product's code (LEDGER 4lx):
// the step-agent table in the marketing package and the floor seat.
// A name that the code does not use is refused and the node is drawn
// without it, so the chart cannot name an agent the code never calls.
//   step:<id>      MARKETING_STEP_AGENTS[id], used by marketingStepAgent
<<<<<<< HEAD
//   floor-seat     the creative director's seat in floor-run.mjs
||||||| merged common ancestors
//   guide-drafter  MARKETING_GUIDE_ROLES.drafter, from the catalogue
//   guide-checker  MARKETING_GUIDE_ROLES.checker, from the catalogue
//   floor-seat     the creative director's seat in floor-run.mjs
=======
//   guide-drafter  MARKETING_GUIDE_ROLES.drafter, from the catalogue
//   guide-checker  MARKETING_GUIDE_ROLES.checker, from the catalogue
>>>>>>> origin/claude/w-fourth-join
import fs from 'node:fs';
import path from 'node:path';

const TABLE = 'packages/marketing/src/marketing/services/step-agents.ts';
<<<<<<< HEAD
const FLOOR = 'tools/lib/floor-run.mjs';
||||||| merged common ancestors
const GUIDE = 'packages/domain-connect/src/guide-build.ts';
const ADJUST = 'packages/marketing/src/marketing/services/job-adjust.ts';
const FLOOR = 'tools/lib/floor-run.mjs';
=======
const GUIDE = 'packages/domain-connect/src/guide-build.ts';
const ADJUST = 'packages/marketing/src/marketing/services/job-adjust.ts';
>>>>>>> origin/claude/w-fourth-join

const text = (root, f) => {
  const p = path.join(root, f);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
};

/** Every non-test source file of the packages, as relative paths. */
function sourceFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(root, dir),
      { withFileTypes: true })) {
      if (['node_modules', 'tests', 'dist', '.next'].includes(e.name)) {
        continue;
      }
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(e.name)) out.push(rel);
    }
  };
  for (const p of fs.readdirSync(path.join(root, 'packages'))) {
    if (fs.existsSync(path.join(root, 'packages', p, 'src'))) {
      walk(`packages/${p}/src`);
    }
  }
  return out;
}

/** The table's rows: {id: {verb, agent}}. */
export function stepAgentTable(root) {
  const t = text(root, TABLE);
  const body = /MARKETING_STEP_AGENTS = \{([\s\S]*?)\n\} as const/.exec(t);
  const rows = {};
  for (const m of (body?.[1] ?? '').matchAll(
    /"?([\w-]+)"?: \{ verb: "(\w+)", agent: "([\w-]+)" \}/g)) {
    rows[m[1]] = { verb: m[2], agent: m[3] };
  }
  return rows;
}

const stepRole = (root, id, ctx) => {
  const row = stepAgentTable(root)[id];
  if (!row) return { problem: `step agent "${id}" is not in the ` +
    'MARKETING_STEP_AGENTS table' };
  const used = new RegExp(`marketingStepAgent\\(\\s*"${id}"\\s*\\)`);
  if (!ctx.files.some((f) => f !== TABLE && used.test(text(root, f)))) {
    return { problem: `no code calls marketingStepAgent("${id}")` };
  }
  return { role: row.agent };
};

<<<<<<< HEAD
const floorRole = (root) => {
  const m = /rt\.models\?\.\['([\w-]+)'\]/.exec(text(root, FLOOR));
  return m ? { role: m[1] } : { problem: `${FLOOR} names no seat role` };
};
||||||| merged common ancestors
const guideRole = (root, which, arts) => {
  const g = text(root, GUIDE);
  const adj = text(root, ADJUST);
  const key = which === 'drafter' ? 'MARKETING_BUILD_MAKER'
    : 'MARKETING_BUILD_REVIEWER';
  const roles = /MARKETING_GUIDE_ROLES = \{([^}]*)\}/.exec(g)?.[1] ?? '';
  if (!new RegExp(`${which}: ${key}`).test(roles.replace(/\s+/g, ' '))) {
    return { problem: `MARKETING_GUIDE_ROLES.${which} is not ${key}` };
  }
  const build = arts.get('website-build');
  const src = which === 'drafter' ? 'BUILD?.producer'
    : 'BUILD?.reviewers[0]';
  if (!adj.includes(src) || !build) {
    return { problem: `${key} is not read from website-build` };
  }
  const role = which === 'drafter' ? build.producer : build.reviewers[0];
  return role ? { role } : { problem: `website-build has no ${which}` };
};

const floorRole = (root) => {
  const m = /rt\.models\?\.\['([\w-]+)'\]/.exec(text(root, FLOOR));
  return m ? { role: m[1] } : { problem: `${FLOOR} names no seat role` };
};
=======
const guideRole = (root, which, arts) => {
  const g = text(root, GUIDE);
  const adj = text(root, ADJUST);
  const key = which === 'drafter' ? 'MARKETING_BUILD_MAKER'
    : 'MARKETING_BUILD_REVIEWER';
  const roles = /MARKETING_GUIDE_ROLES = \{([^}]*)\}/.exec(g)?.[1] ?? '';
  if (!new RegExp(`${which}: ${key}`).test(roles.replace(/\s+/g, ' '))) {
    return { problem: `MARKETING_GUIDE_ROLES.${which} is not ${key}` };
  }
  const build = arts.get('website-build');
  const src = which === 'drafter' ? 'BUILD?.producer'
    : 'BUILD?.reviewers[0]';
  if (!adj.includes(src) || !build) {
    return { problem: `${key} is not read from website-build` };
  }
  const role = which === 'drafter' ? build.producer : build.reviewers[0];
  return role ? { role } : { problem: `website-build has no ${which}` };
};

>>>>>>> origin/claude/w-fourth-join

/** Roles and problems for a node's code references. */
export function codeAgents(root, refs) {
  const ctx = { files: sourceFiles(root) };
  const roles = [];
  const problems = [];
  for (const ref of refs) {
    const r = ref.startsWith('step:') ? stepRole(root, ref.slice(5), ctx)
<<<<<<< HEAD
      : ref === 'floor-seat' ? floorRole(root)
        : { problem: `unknown agent reference ${ref}` };
||||||| merged common ancestors
      : ref === 'guide-drafter' ? guideRole(root, 'drafter', arts)
        : ref === 'guide-checker' ? guideRole(root, 'checker', arts)
          : ref === 'floor-seat' ? floorRole(root)
            : { problem: `unknown agent reference ${ref}` };
=======
      : ref === 'guide-drafter' ? guideRole(root, 'drafter', arts)
        : ref === 'guide-checker' ? guideRole(root, 'checker', arts)
          : { problem: `unknown agent reference ${ref}` };
>>>>>>> origin/claude/w-fourth-join
    if (r.role) roles.push(r.role);
    else problems.push(r.problem);
  }
  return { roles, problems };
}
