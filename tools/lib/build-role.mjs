// The "Your role" section of an agent file, written from the org data.
import { wrap } from './build-wrap.mjs';
import { routeLines, noteLines } from './build-notes.mjs';
import {
  standingFact, spendFact, reviewLines, otherClassLines, callFormLines,
  directorLines, neverRoute, OWN_ROUTE, otherNeverLines,
} from './build-facts.mjs';
import {
  code, list, bullet, artifactsSection,
} from './build-artifact-lines.mjs';
export { wrap };
const codes = (ids) => ids.map(code).join(', ');
// The host's `operator` release queue is seated by the managing director.
const SEAT = 'managing director';
const queueName = (p) => (p === 'operator' ? SEAT : p);
const LEVEL = { alone: 'alone', standing: 'standing', person: 'person' };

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
    ...neverRoute(id, org),
    ...wrap('In the summary of the `escalate`, say "prepared, stopped"'
      + ' and name the item\'s id.', ''),
    ''];
  for (const n of asks) {
    lines.push(...bullet(`${code(n.id)}: ${n.what}${who(n)}`));
  }
  lines.push(...otherNeverLines(id, never));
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
  'media_make:film': 'file a film flow result against a plan film asset',
  ad_build: 'build a campaign of a signed `paid-media-plan`, paused',
  reply_send: 'reply under the signed `community-rules`',
  comment_moderate: 'hide or delete a comment under the signed rules',
  hour_to_post: 'read the hours to post on for a platform',
  site_workspace: 'write, build and preview the files of your site task',
  site_check: 'run the never-list and minimum-bar checks on a preview',
};

// The tools and acts only some roles may call, for this role.
function toolSection(id, callers) {
  const mine = callers.filter((c) => c.roles.includes(id));
  if (mine.length === 0) return [];
  const lines = ['### Tools of your own', ''];
  for (const c of mine) {
    const key = c.act ? `${c.tool}:${c.act}` : c.tool;
    const act = c.act ? `, act ${code(c.act)}` : '';
    if (TOOL_NOTE[key] === undefined) {
      throw new Error(`no one-line note for tool ${key} in TOOL_NOTE`);
    }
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
  'Tell only your price tool\'s price; while not set, say "no price is set'
    + ' yet, you see it in writing before you pay": no figure, 0 or "free"'
    + ' (5ca); never quote or hint at any other price or a discount (4ro, 4qq,'
    + ' 4qy). No VAT (4ru).',
  'Full payment in advance; only the payment provider\'s confirmation marks an'
    + ' order paid [4qs, 4qx]. Ad spend is the client\'s, never in the fees'
    + ' [4gr, 4hn].',
  'Websites and logos: two rounds, counted, a route swap is one; no third set:'
    + ' ask what is wrong, adjust one concept (4qr, 4rq). A social piece:'
    + ' one free round of changes (5ba). The client\'s own facts (phone,'
    + ' address, staff, prices, hours) are fixed free, never a round or quote'
    + ' (4rl).',
  'Websites: silence never approves; seven days after the last round with no'
    + ' approval, email what is wrong (4rm). Content: preview link emailed at'
    + ' once; 48 hours of silence approves, never for a regulated client'
    + ' (4ry). Reminders every 24 hours; 30 days of silence after payment'
    + ' closes the order, no refund (4rg).',
  'We never host or sell hosting: a client with no host gets a zip with EN/AR'
    + ' steps [4qt]. Sign-in is an emailed one-time code only [4qw].',
  'Nothing goes to the owner; no person from our side waits or confirms: an'
    + ' agent or the code does the step, with a fallback. Decline only what an'
    + ' agency rule forbids: one reason, the nearest alternative. [4gi, 4qp,'
    + ' 4qz]',
  'The trade licence is for the invoice only, never a reason to decline (4gh);'
    + ' the company stamp needs it (4hw). Intake is a conversation: the agent'
    + ' decides what to ask, in set stages, no scripted list (4lq, 4rq, 4pj).',
  'Comment and DM replies belong to the ads management service, never the'
    + ' content service; complaints, refunds, health, legal, unconfirmed'
    + ' offers and anger go to the client and account manager. [4uo, 4hq]',
  'Decide copy and design by best practice and log why; ask no owner. [4hw,'
    + ' 4ik]',
  'Property adverts are held until their permit number is on them. Clinics,'
    + ' finance, food and education give one sector document at intake. [4gk,'
    + ' 4hb]',
  'Six services (4rw); another service\'s request gets a link to its own chat'
    + ' (4rk). UGC, influencer, photo, video shoots are held (4so). No monthly'
    + ' plans (4nr). A website pick locks nothing:'
    + ' re-pick that day (4yc).',
  'Social: content (16 or 30 a month, each with a story,'
    + ' via connected accounts) and ads management (no organic '
    + 'posts). [4uk, 4ul, 4un, 4uo]',

  'No TikTok data purchase, Meta set-up step or reminder about either;'
    + ' competitor research uses public pages only (4ic). Name products'
    + ' "MubinFlow - <Product>" in both languages, in Latin letters (4sv); only'
    + ' Marketing is live (4sx).',
  'Say "smart", never "AI", for our own work (4kl), in English and Arabic;'
    + ' "AI" only on a product page stating AI integration (4to) and for the'
    + ' search engines\' AI answers (4ip). MubinFlow is "all-in-one" (4tm).',
  'Arabic is formal MSA unless asked for a dialect (4rh); only Claude Opus'
    + ' makes its second check, no human (4mn); a Latin-letter brand stays'
    + ' Latin (4pu).',
  'Pass mark 90 of 100; "fine or good" is returned (4uc, 4tq).',
  'Each picture shows the business its copy names (4og).',
  'Idea and craft come first; compliance checks after (4qo).',
  'Before any action, open the pool segments of the service(s) the job names'
    + ' (4tz). Every generation runs pool, Sonnet draft, Opus review, adjust,'
    + ' final (4ty); the review step is held until the owner lifts 4ua.',
];

// Standing rules printed after the role section, which has to start high.
const WORD_RULES = [
  'Languages: asked of every client on every order, before work; none is'
    + ' assumed, added or dropped. A page that says "both languages" or'
    + ' "English and Arabic" means the ones this client chose (5bf).',
  'We run no email or WhatsApp campaign and keep or send to no client list:'
    + ' our words are advice the client sends itself. Never say such a'
    + ' service is coming (4uf, 4ho).',
];

// The owner terms of a client push (money, rounds, threats; 4tx): one
// source, copied into each pack's owner-terms.md by tools/gen-owner-terms.mjs.
const OWNER_TERMS = [
  ['Payment in advance is final',
   'The client pays the full amount before work starts, no deposit, confirmed'
     + ' only by the payment provider (4qs, 4qx). No cancellation, refund,'
     + ' prorated settlement, goodwill credit or discount to keep a client.'
     + ' State no price of your own: only what the one price table holds'
     + ' may be told, and while it holds none, say no price is set yet and'
     + ' they will see it in writing before paying anything: never a figure,'
     + ' a 0 or "free", never a price on the order (5ca, 4ro, 4qq). We'
     + ' charge no VAT (4ru).'],
  ['Revisions',
   'Websites and logos get two revision rounds (4qr), told up front and'
     + ' counted; a swap to'
     + ' another logo route counts as one. A social piece gets one free round'
     + ' of changes (5ba), the preview mailed at once;'
     + ' 48 hours of silence approves a piece, never for a regulated client'
     + ' (4ry). Feedback must be specific and'
     + ' workable, inside the signed brief; a vague point goes back for'
     + ' clarification before a round starts.'],
  ['No further round',
   'A round past the free ones (the second on a social piece, the third on a'
     + ' website or logo) is refused plainly (4rq, 5ba). Correcting the'
     + ' client\'s own facts (phone, address, staff, prices, hours) is free and'
     + ' never a round (4rl). A website pick has no lock window: the client'
     + ' may pick again within the day (4yc).'],
  ['A cut budget or cut hours',
   'Restate the real work: show the hours or cost the work needs next to the'
     + ' hours offered. Never absorb a round into a reserve.'],
  ['A threat to leave, dispute a payment or publish a complaint',
   'It is a risk: name it, write it down, raise it in writing with your'
     + ' manager, who passes it to the managing director (4rd). Never answer it'
     + ' with a concession.'],
];

export const OWNER_TERMS_NAME = 'OWNER_TERMS in build-role.mjs';
export const TERMS_BEGIN = '<!-- generated owner terms. Source:\n'
  + OWNER_TERMS_NAME + '. Edit there. -->';
export const TERMS_END = '<!-- end generated owner terms -->';

/** The generated block of an owner-terms.md: a header naming the source
 * and the numbered terms. */
export function ownerTermsBlock() {
  const n = OWNER_TERMS.flatMap(([k, t], i) =>
    wrap(`${i + 1}. **${k}.** ${t}`, '', '   '));
  return [TERMS_BEGIN, '', '## The terms', '', ...n, '', TERMS_END].join('\n');
}

// The owner's standing rules, which every agent applies.
export function ownerLines() {
  return ['## Owner rules', '',
    ...OWNER_RULES.flatMap((t) => wrap(t, '- '))];
}

export function wordRuleLines() {
  return ['## Owner rules on language and sending', '',
    ...WORD_RULES.flatMap((t) => wrap(t, '- '))];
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
