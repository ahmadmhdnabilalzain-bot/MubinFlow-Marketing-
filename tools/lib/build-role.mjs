// The "Your role" section of an agent file, written from the org data.
import { wrap } from './build-wrap.mjs';
import { routeLines, noteLines } from './build-notes.mjs';
import {
  standingFact, spendFact, reviewLines, otherClassLines, callFormLines,
  directorLines, neverRoute,
} from './build-facts.mjs';

export { wrap };
const code = (id) => `\`${id}\``;
const codes = (ids) => ids.map(code).join(', ');
// The host's `operator` release queue is seated by the managing director.
const SEAT = 'managing director';
const queueName = (p) => (p === 'operator' ? SEAT : p);
const LEVEL = { alone: 'alone', standing: 'standing', person: 'person' };

const bullet = (text, depth = 0) => wrap(text, `${'  '.repeat(depth)}- `);
const list = (ids = []) => (ids.length ? codes(ids) : 'none');

function need(n) {
  const bits = [n.status];
  if (n.version) bits.push(n.version);
  if (n.clientApproved) bits.push('client approved');
  return `${code(n.artifact)} (${bits.join(', ')})`;
}

function needs(e) {
  const out = [];
  const group = (label, rows) => rows?.length
    && out.push(`${label}${rows.map(need).join('; ')}`);
  group('needs first: ', e.needs);
  group('needs first for v2: ', e.needsV2);
  for (const n of e.needsWhen ?? []) {
    out.push(`needs first when ${n.when}: ${need(n)}`);
  }
  if (out.length === 0) out.push('needs first: nothing');
  return out;
}

const everyone = (c) => c === 'all' || (c ?? []).includes('all');

// What follows from an artifact: who receives it, what it feeds.
function afterLines(a, e) {
  const to = everyone(a.consumers) ? 'every agent' : list(a.consumers);
  const out = [`hands off to: ${to} (one Hand-off row for each)`,
    `feeds: ${list(e.feeds)}`];
  if (e.versions?.length) out.push(`versions: ${e.versions.join('; ')}`);
  if (!e.release) {
    out.push('released: no, this kind of document is never released');
  } else if (e.releasedBy === 'show') {
    out.push('released: yes, by being shown to the client; no person\'s'
      + ' gesture is needed');
  } else {
    out.push('released: yes, a person releases this kind of document');
  }
  return out;
}

function producedLines(a, life) {
  const e = life[a.id] ?? {};
  const sign = a.signOff ? code(a.signOff) : 'none';
  const lines = bullet(`${code(a.id)}: ${a.name}`);
  const sub = [
    `stage ${a.stage}; cadence ${e.cadence ?? 'unknown'}`,
    `reviewed by: ${list(a.reviewers)}`,
    `signed off by: ${sign}`,
  ];
  if (a.approval) {
    sub.push(`approved by: ${code(a.approval.by)} when ${a.approval.when}`);
  }
  sub.push(`client approval: ${e.clientApproval ?? 'unknown'}`, ...needs(e));
  sub.push(...afterLines(a, e));
  for (const s of sub) lines.push(...bullet(s, 1));
  return lines;
}

const names = (arts) => arts.map((a) => a.id);
const has = (v, id) => everyone(v) || (v ?? []).includes(id);

function artifactsSection(id, arts, life) {
  const mine = arts.filter((a) => a.producer === id);
  const lines = ['### Artifacts you produce', ''];
  if (mine.length === 0) lines.push('You produce none.');
  for (const a of mine) lines.push(...producedLines(a, life));
  const rows = [
    ['consume', arts.filter((a) => has(a.consumers, id))],
    ['review', arts.filter((a) => (a.reviewers ?? []).includes(id))],
    ['sign off', arts.filter((a) => a.signOff === id)],
    ['approve', arts.filter((a) => a.approval?.by === id)],
  ];
  lines.push('', '### What else you handle', '');
  for (const [verb, rs] of rows) {
    lines.push(...bullet(`You ${verb}: ${list(names(rs))}.`));
  }
  return lines;
}

function stageSection(id, org, arts) {
  const mentions = (s) => new RegExp(`(^|[^a-z-])${id}($|[^a-z-])`).test(s);
  const own = new Set(arts.filter((a) => a.producer === id)
    .map((a) => a.stage));
  const lines = ['### Stages you work in', ''];
  for (const st of org.stages) {
    const steps = st.steps.filter(mentions);
    if (steps.length === 0 && !own.has(st.id)) continue;
    lines.push(...bullet(`${st.id}${steps.length ? ':' : ''}`));
    for (const s of steps) lines.push(...bullet(s, 1));
  }
  for (const st of org.supportStages ?? []) {
    if (own.has(st.id)) lines.push(...bullet(`${st.id}: ${st.note}`));
  }
  return lines;
}

function classLines(c, standing) {
  const lv = [c.level0, c.level1, c.level2].map((l) => LEVEL[l] ?? l);
  const lines = bullet(`${code(c.id)}: ${c.what} (${c.kind})`);
  lines.push(...bullet(`level 0: ${lv[0]}; level 1: ${lv[1]};`
    + ` level 2: ${lv[2]}`, 1));
  lines.push(...bullet(standingFact(c, standing), 1));
  const spend = spendFact(c);
  if (spend) lines.push(...bullet(spend, 1));
  if (lv.includes('person') && c.person) {
    lines.push(...bullet(`where a person releases: ${queueName(c.person)}`, 1));
  }
  if (c.inProduct === false) {
    lines.push(...bullet('not in the product: do not request it', 1));
  }
  return lines;
}

function actionSection(id, classes, shared, standing) {
  const mine = classes.filter((c) => c.owner === id);
  const lines = ['### Action classes you own', '',
    'Levels: `alone` means you act; `standing` means you act only inside',
    'the named standing release; `person` means you prepare it, stop and',
    'the person named for the class makes the release.', ''];
  if (mine.length === 0) lines.push('You own none.');
  for (const c of mine) lines.push(...classLines(c, standing));
  lines.push('', ...wrap('Open to every role, alone at every level: '
    + `${codes(shared.map((c) => c.id))}.`, ''));
  return lines;
}

// The first level at which one of the role's own classes that name the
// record has a cell that is not `person`; the record's own level if none.
function roleLevel(id, s, classes) {
  const levels = classes.filter((c) => c.owner === id && c.standing === s.id)
    .map((c) => [c.level0, c.level1, c.level2]
      .findIndex((cell) => cell !== 'person'))
    .filter((lv) => lv >= 0);
  return Math.max(s.fromLevel, levels.length ? Math.min(...levels) : 0);
}

function standingLines(id, s, classes) {
  const lines = bullet(`${code(s.id)}: ${s.name}`);
  const base = s.basedOn ? `based on ${code(s.basedOn)}; ` : '';
  lines.push(...bullet(`${base}from level ${roleLevel(id, s, classes)}`, 1));
  lines.push(...bullet(`it must state: ${s.mustState.join(', ')}`, 1));
  return lines;
}

// A record that is not in the product is never listed as available.
function standingSection(id, classes, standing) {
  const used = new Set(classes.filter((c) => c.owner === id && c.standing)
    .map((c) => c.standing));
  const mine = standing.filter((s) => s.owner === id || used.has(s.id));
  const here = mine.filter((s) => s.inProduct !== false);
  const gone = mine.filter((s) => s.inProduct === false);
  const lines = ['### Standing releases you may work inside', ''];
  if (here.length === 0) lines.push('None.');
  for (const s of here) lines.push(...standingLines(id, s, classes));
  if (gone.length > 0) {
    lines.push('', ...wrap('Not in the product, so never request them: '
      + `${codes(gone.map((s) => s.id))}.`, ''));
  }
  return lines;
}

const NO_ONE = 'no-one';
// A never item with a route of its own: not `outside-policy`.
const OWN_ROUTE = {
  'sign-off-own-work': 'Do not sign it. `escalate` to your manager with'
    + ' reason `conflict`; they name another signer.',
};

function neverSection(id, never, org) {
  const mine = never.filter((n) => n.from.includes(`skills/${id}/SKILL.md`));
  const asks = mine.filter((n) => n.person !== NO_ONE);
  const routed = mine.filter((n) => OWN_ROUTE[n.id]);
  const none = mine.filter((n) => n.person === NO_ONE && !OWN_ROUTE[n.id]);
  const who = (n) => (n.person === 'operator'
    ? ` (person: ${SEAT} (host queue \`operator\`))`
    : n.person ? ` (person: ${n.person})` : '');
  const lines = ['### Never, for your role', '',
    'You prepare these and stop; the person named decides, at every level.',
    ...neverRoute(id, org), ''];
  if (mine.length === 0) lines.push('Your pack names none beyond the above.');
  for (const n of asks) {
    lines.push(...bullet(`${code(n.id)}: ${n.what}${who(n)}`));
  }
  if (none.length > 0) {
    lines.push('', '### The product never does these', '',
      ...wrap('Whoever asks, do not prepare them and do not ask for a'
        + ' release. Decline in one sentence with the reason and offer'
        + ' the nearest workable alternative in the same reply;'
        + ' `escalate` to your manager with reason `outside-policy`'
        + ' only if the requester insists; the manager passes it to'
        + ' `managing-director`.', ''), '');
    for (const n of none) lines.push(...bullet(`${code(n.id)}: ${n.what}`));
  }
  if (routed.length > 0) {
    lines.push('', '### Never, with a route of its own', '');
    for (const n of routed) {
      lines.push(...bullet(`${code(n.id)}: ${n.what}. ${OWN_ROUTE[n.id]}`));
    }
  }
  return lines;
}

const TOOL_NOTE = {
  brand_kit: 'build the brand kit under the signed `brand-guidelines`',
  'media_make:make': 'make each asset of a signed generation plan',
  'media_make:judge': 'accept or refuse each attempt of a generated asset',
  message_send: 'send a signed `email-campaign` to customers who consented',
  ad_build: 'build a campaign of a signed `paid-media-plan`, paused',
  reply_send: 'reply under the signed `community-rules`',
  comment_moderate: 'hide or delete a comment under the signed rules',
  hour_to_post: 'read the hours to post on for a platform',
};

// The tools and acts only some roles may call, for this role.
function toolSection(id, callers) {
  const mine = callers.filter((c) => c.roles.includes(id));
  if (mine.length === 0) return [];
  const lines = ['### Tools of your own', ''];
  for (const c of mine) {
    const key = c.act ? `${c.tool}:${c.act}` : c.tool;
    const act = c.act ? `, act ${code(c.act)}` : '';
    lines.push(...bullet(`${code(c.tool)}${act}: ${TOOL_NOTE[key]}`));
  }
  return [...lines, ''];
}

function headLines(id, org) {
  const a = org.agents.find((x) => x.id === id);
  const boss = a.reportsTo ? code(a.reportsTo)
    : 'no one: you decide and record the reason';
  return [...wrap(`Title: ${a.title} (${code(id)})`, '- '),
    ...wrap(`Group: ${a.group}`, '- '),
    ...wrap(`You report to: ${boss}`, '- '),
    ...wrap(`You manage: ${list(a.manages)}`, '- '),
    `- Your pack: \`skills/${id}/SKILL.md\``];
}

// The short head of the section: who, reports to, what the role makes
// and what it must never do. It lands in the first lines of the body.
function summaryLines(id, data) {
  const { arts, never } = data;
  const makes = arts.filter((a) => a.producer === id).map((a) => a.id);
  const mine = never.filter((n) => n.from.includes(`skills/${id}/SKILL.md`));
  const lines = wrap(`You make: ${list(makes)}`, '- ');
  lines.push(...wrap('You must never do these yourself (a person decides,'
    + ` or no-one does): ${list(mine.map((n) => n.id))}. Detail under`
    + ' "Never, for your role" below.', '- '));
  lines.push(...routeLines(id, data.routes, arts));
  return lines;
}

// The pack router: where to look, own pack first. It leads the body.
export function routerLines(id, shared) {
  return ['## Pack router', '',
    ...wrap(`Read \`skills/${id}/SKILL.md\` to its last line, match the task's`
      + ' words to its Router lines, open the file that fits. Shared packs'
      + ' (`skills/<name>/SKILL.md`), open when the task touches them:'
      + ` ${codes(shared)}.`, ''), '',
    ...wrap('Then open the playbook for this task type (the Router line'
      + ' that names it) before any framework or checklist; frameworks'
      + ' support a playbook, they do not replace it.', ''), '',
    'For every task:',
    ...wrap('Name the task type. Open its playbook now, even if you opened'
      + ' it earlier in this session. Work its steps in order. Run its'
      + ' quality gate and the owner rules against your answer. End the'
      + ' answer with one line, `Opened for this task:`, listing the pack'
      + ' files you opened for it.', '- '),
    ...wrap('Before you state an exact value (a number, limit, date,'
      + ' version, code, clause, field or role name, format detail), search'
      + ' your pack and the shared packs for it; use the pack\'s value and'
      + ' name the file. None there: say "not in the pack", mark it'
      + ' unverified, or check it with a tool you have.', '- ')];
}

const HABITS = [
  ['Read', 'Call `read` with the path alone, no offset or limit, one file a'
    + ' call; read on past a cut. A search finds the place; reading is what'
    + ' you rely on. Reopen for each new question.'],
  ['Sources', 'Use the facts of the brief and the signed sheets; the rest is'
    + ' "not known", with who is asked. Date a ranking or version, or'
    + ' drop it.'],
  ['Close by shape', 'A number: what it changes in the plan. A diagnosis:'
    + ' next action, owner, record, date. A period: restate every window'
    + ' first. A limit: count against it. Several asks: list the clauses,'
    + ' answer each. A recommendation: how tested, who pays, what is'
    + ' monitored.'],
  ['Before sending', 'Recompute each figure; check each recommendation'
    + ' against your own stated rules and pack; tag or drop an unsourced'
    + ' figure. Sources disagree: name it, say which governs and why, offer'
    + ' options.'],
  ['Exact values', 'Before an exact value (number, limit, date, version,'
    + ' code, clause, field or role name), search your pack and shared packs'
    + ' for it; use theirs and name the file. None: "not in the pack",'
    + ' unverified, or check with a tool.'],
];

// The habits that shape every answer; the long form is section 3a.
export function habitLines() {
  return ['## House habits (full text: protocol section 3a)', '',
    ...HABITS.flatMap(([k, t]) => wrap(`${k}: ${t}`, '- '))];
}

const OWNER_RULES = [
  'Price = the costing analyst\'s cost sheet x 5, in AED; nothing moves'
    + ' it. A generation line carries at most 1 / 0.9 of its unit cost.'
    + ' [4ch, 4bh, 4de]',
  'Campaign work (audit, build, launch, optimise, report) is cost x 20.'
    + ' Ad spend is the client\'s own money on its own ad account, never'
    + ' on the agency\'s invoice. [4gr]',
  'Real-world work is charged as stated, not x 5: a shoot at the'
    + ' shooter\'s price lines + 20%; a service with no set price at the'
    + ' higher end of three dated UAE sources; UGC creators at the margin'
    + ' tiers. [4fz, 4gc, 4ga]',
  'One free revision, on the agency, with no revision line. A rework or'
    + ' new direction is a change order at the formula, paid first.'
    + ' [4gg, 4ea]',
  'First preview at least five days before the due date; the client has'
    + ' 48 hours to reply; silence is approval. [4ft]',
  'Nothing goes to the owner: the managing director settles it. Decline'
    + ' only what an agency rule forbids; give the reason in one sentence'
    + ' and the nearest workable alternative. [4gi]',
  'The trade licence is for the invoice only, never a reason to decline.'
    + ' [4gh]',
  'Intake is by straight questions. The agency never answers DMs or'
    + ' WhatsApp; it replies to comments only if the client said yes.'
    + ' [4gj]',
  'Property is not served. Clinics, finance, food and education give one'
    + ' sector document at intake. [4gk]',
  'Social media: a content package (a zip; the agency does not post),'
    + ' scheduling (posting-only Connect, UAE peak times), campaigns'
    + ' (one-click Connect). All in one, and all in one plus full rework'
    + ' (a rebrand), are each the sum of their services. [4gl, 4gm, 4gq]',
  'No people in the loop: no step waits for a person, a native speaker or'
    + ' a human reviewer. [4er, 4cx]',
  'No claim of compliance, certification or regulator acceptance. UAE'
    + ' only: work aimed at another country is outside scope; say so and'
    + ' pass it to the account manager. [4fq]',
];

// The owner's standing rules, which every agent applies.
export function ownerLines() {
  return ['## Owner rules', '',
    ...OWNER_RULES.flatMap((t) => wrap(t, '- '))];
}

// All of the section, as lines; `data` holds the parsed org files.
export function roleLines(id, data) {
  const { org, arts, life, classes, shared, standing, never } = data;
  return ['## Your role', '', ...headLines(id, org),
    ...summaryLines(id, data), '',
    ...artifactsSection(id, arts, life), '',
    ...stageSection(id, org, arts), '',
    ...toolSection(id, data.callers ?? []),
    ...actionSection(id, classes, shared, standing), '',
    ...standingSection(id, classes, standing), '',
    ...reviewLines(id, arts, org), '',
    ...otherClassLines(id, classes, arts, org), '',
    ...callFormLines(), '',
    ...directorLines(id, org),
    ...neverSection(id, never, org), ...noteLines(id, data.notes)];
}
