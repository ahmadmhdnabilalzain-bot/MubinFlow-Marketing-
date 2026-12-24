// The shape of the flowchart the owner described (LEDGER 4lm, 4lo,
// 4lx, 4lz): nodes, decisions and the arrows between them. Only the
// shape is written here. Every agent of a node is read from the code
// (the artifacts' maker, reviewers and sign-off in the catalogue, the
// approvers in `ok-` nodes, constants in the gates); its model from
// org/runtime.json. Each node's proof is its requirements, probed
// (flow-map-reqs.mjs, flow-graph-reqs.mjs). A node with no proven
// requirement, or no agent read from code, is drawn red, "missing".
// Positions are computed from this graph by the page writer.
import { PICTURE_APPROVER } from './step-loop.mjs';
import { INTAKE_FIELDS } from './intake-gate.mjs';

const n = (id, label, o = {}) => ({ id, kind: 'step', label, ...o });
const d = (id, label, o = {}) => ({ id, kind: 'decision', label, ...o });
const ap = (id, parent, by, label, reqs) => ({ id, kind: 'approval',
  parent, by, label, reqs });
const e = (from, to, kind = 'next', o = {}) => ({ from, to, kind, ...o });
const BRIEF = ['client-brief'];

export const NODES = [
  n('start', 'Inquiry and sign-up', { step: 'sign-up',
    codeAgents: ['step:sign-up'],
    reqs: ['signup-mobile', 'signup-order', 'signup-service'] }),
  n('open', 'Intake chat opens', { artifacts: BRIEF,
    reqs: ['intake-chat', 'intake-agent'] }),
  d('site', 'Has a website?', { artifacts: BRIEF,
    reqs: ['site-decision', 'intake-scenario', 'intake-site-first'] }),
  n('brand', 'Brand read from the site; client confirms', { artifacts:
    ['assessment-website'], agents: [INTAKE_FIELDS.reviewer],
  reqs: ['intake-site', 'intake-brand-kept', 'intake-upgrade-brand'] }),
  d('logo', 'Has a logo?', { col: 1, artifacts: BRIEF,
    reqs: ['logo-decision', 'intake-brand'] }),
  n('logo-job', 'Logo service first: brief, routes, final logo',
    { col: 1, artifacts: ['logo-brief', 'logo-routes'],
      reqs: ['intake-logo-first'] }),
  n('gather', 'Intake chat gathers the requirements', { artifacts:
    BRIEF, agents: [INTAKE_FIELDS.reviewer], reqs: ['intake-reviewer',
      'intake-own-site'] }),
  d('enough', 'Reviewer: enough to build?', { artifacts: BRIEF,
    agents: [INTAKE_FIELDS.reviewer], reqs: ['enough-decision'] }),
  n('strategy', 'Strategy, brand and direction', { step:
    'strategy-chain', reqs: ['chain-signed'] }),
  n('floorg', 'Floor guidelines from the studies, checked', {
    codeAgents: ['floor-seat'],
    reqs: ['floor-guidelines', 'floor-set'] }),
  n('pay', 'Brief confirmed, then the client pays in full', {
    step: 'payment', codeAgents: ['step:payment'],
    reqs: ['pay-first', 'pay-ask', 'pay-gate', 'pay-invoice', 'pay-link',
      'pay-order'] }),
  n('council', 'Council on different models', { step: 'council', seats: true,
    reqs: ['council-mix', 'council-run', 'council-slots', 'council-seats',
      'council-knowledge'] }),
  d('distinct', 'Judge: are the five distinct?', { seats: true,
    reqs: ['distinct-judge'] }),
  n('concepts', 'Five concepts, drafted fast', { step: 'concepts',
    reqs: ['concepts-five', 'concepts-time'] }),
  n('previews', 'Each concept as a coded page, floor-judged', {
    step: 'previews', agents: ['web-developer'], seats: true,
    reqs: ['previews-gates', 'previews-floor', 'previews-signoff'] }),
  n('pictures', 'Prompts and the five pictures', { step: 'pictures',
    reqs: ['pictures-prompts', 'pictures-make'] }),
  d('premium', 'Director: premium?', { agents: [PICTURE_APPROVER],
    reqs: ['pictures-loop'] }),
  d('floor1', 'Floor gate: clearly above the floor, not a copy?', {
    seats: true, reqs: ['floor-judge', 'floor-pics', 'no-reskin'] }),
  n('shortlist', 'Shortlist to the client', { agents: [PICTURE_APPROVER],
    reqs: ['pictures-director'] }),
  n('pick', 'Client picks one', { agents: [PICTURE_APPROVER],
    step: 'client-pick', reqs: ['pick-binding'] }),
  n('motion-choice', 'Live 3D, film or made 3D', { artifacts:
    ['website-motion-choice'], step: 'motion-choice',
  reqs: ['motion-choice'] }),
  n('details', 'Copy, visuals, design details', { step: 'details',
    reqs: ['details-agency'] }),
  n('build', 'Build, with motion when chosen', { step: 'build',
    agents: ['web-developer'], reqs: ['build-done', 'motion-build'] }),
  n('hosting', 'Client names the hosting provider', { step: 'hosting',
    codeAgents: ['step:hosting-answer', 'step:connection'],
    reqs: ['hosting-ask', 'hosting-connect'] }),
  d('guide-have', 'Guide for this provider?', { col: 1,
    codeAgents: ['step:guide'],
    reqs: ['guide-have'] }),
  n('guide-build', 'Guide built from the provider\'s help pages, ' +
    'checked, kept', { beside: 'guide-have',
    codeAgents: ['guide-drafter', 'guide-checker'], reqs: ['guide-build'] }),
  n('host-guide', 'The provider\'s guide and its steps, with pictures, sent', {
    col: 1, codeAgents: ['step:guide'], reqs: ['host-guide'] }),
  d('host-ok', 'Records and site right?', { col: 1,
    makers: ['website-launch'], reqs: ['host-verify'] }),
  n('host-grant', 'One link: the client grants access', {
    codeAgents: ['step:connection'],
    reqs: ['host-grant'] }),
  n('host-set', 'Agent sets the DNS and hosting', {
    codeAgents: ['step:dns-change'], reqs: ['host-set'] }),
  n('host-check', 'Live check of the site', { artifacts: ['qa-report'],
    reqs: ['live-check'] }),
  n('host-revoke', 'Grant revoked or expired', {
    codeAgents: ['step:grant-close'], reqs: ['host-revoke'] }),
  d('changes', 'Client wants changes?', { actors: ['client'],
    makers: ['website-build'], reqs: ['changes-loop'] }),
  d('free', 'Revision round left?', { col: 1, makers: ['website-build'],
    reqs: ['free-revision'] }),
  n('corder', 'Outside the order: refused, may be a new order', {
    col: 1, makers: ['website-build'], reqs: ['free-revision'] }),
  d('floor2', 'Floor gate: clearly above the floor, not a copy?', {
    seats: true, reqs: ['floor-judge', 'floor-built', 'no-reskin'] }),
  n('adjust', 'Adjustment through the chat', { beside: 'changes',
    makers: ['website-build'], step: 'adjustments',
    reqs: ['adjust-record', 'adjust-chat'] }),
  n('live', 'QA, deploy live, live check', { step: 'live-deploy',
    reqs: ['live-needs', 'live-record-calls', 'live-publish'] }),
  { id: 'end', kind: 'end', label: 'Delivered', reqs: [] },
  ap('ok-brief', 'gather', 'client', 'Client confirms the brief',
    ['ok-brief-client']),
  ap('ok-brand', 'brand', 'client', 'Client confirms the brand',
    ['ok-brand-client']),
  ap('ok-review', 'enough', INTAKE_FIELDS.reviewer, 'Reviewer\'s yes',
    ['ok-brief-reviewer']),
  ap('ok-logo', 'logo-job', 'client', 'Client approves the logo',
    ['ok-logo-client']),
  ap('ok-pictures', 'pictures', PICTURE_APPROVER,
    'Director approves pictures', ['ok-pictures-director']),
  ap('ok-pick', 'pick', 'client', 'Client picks (binding)',
    ['ok-pick-client']),
  ap('ok-motion', 'motion-choice', 'client', 'Client chooses motion',
    ['ok-motion-client']),
  ap('ok-copy', 'details', 'client', 'Client approves the copy',
    ['ok-copy-client']),
  ap('ok-grant', 'host-grant', 'client', 'Client grants access',
    ['ok-grant-client']),
  ap('ok-final', 'live', 'client', 'Client\'s final approval',
    ['ok-final-client']),
  ap('ok-launch', 'live', 'operations-manager', 'Launch sign-off',
    ['ok-launch-ops']),
];

export const EDGES = [
  e('start', 'open'), e('open', 'site'),
  e('site', 'brand', 'yes', { label: 'yes: upgrade',
    reqs: ['site-decision'] }),
  e('site', 'logo', 'no', { label: 'no: new site',
    reqs: ['site-decision'] }),
  e('brand', 'gather'),
  e('logo', 'gather', 'yes', { label: 'yes: keep the brand',
    reqs: ['logo-decision'] }),
  e('logo', 'logo-job', 'no', { label: 'no logo: logo first',
    reqs: ['intake-logo-first'] }),
  e('logo-job', 'gather'),
  e('gather', 'enough'),
  e('enough', 'gather', 'loop', { label: 'reviewer says no: its gaps ' +
    'go back to the chat', reqs: ['enough-loop'] }),
  e('enough', 'strategy', 'yes', { label: 'yes',
    reqs: ['enough-decision'] }),
  e('strategy', 'floorg'), e('floorg', 'pay'), e('pay', 'council'),
  e('council', 'distinct'),
  e('distinct', 'council', 'loop', { label: 'a pair is named: back to ' +
    'drafting', reqs: ['distinct-judge'] }),
  e('distinct', 'concepts', 'yes', { label: 'yes: five distinct',
    reqs: ['distinct-judge'] }),
  e('concepts', 'council', 'loop', { label: 'concept refused: redraft',
    reqs: ['concepts-loop'] }),
  e('concepts', 'previews'), e('previews', 'pictures'),
  e('pictures', 'premium'),
  e('premium', 'pictures', 'loop', { label: 'not premium: made again',
    reqs: ['pictures-loop'] }),
  e('premium', 'floor1', 'yes', { label: 'yes',
    reqs: ['pictures-loop'] }),
  e('floor1', 'pictures', 'loop', { label: 'below the floor: the work ' +
    'goes back', reqs: ['floor-pics'] }),
  e('floor1', 'shortlist', 'yes', { label: 'yes: at least equal',
    reqs: ['floor-judge'] }),
  e('shortlist', 'pick'), e('pick', 'motion-choice'),
  e('motion-choice', 'details'),
  e('details', 'build'), e('build', 'hosting'),
  e('hosting', 'host-grant', 'next', { label: 'after providers ' +
    'approve us' }),
  e('hosting', 'guide-have', 'next', { label: 'today: until then',
    reqs: ['guide-have'] }),
  e('guide-have', 'host-guide', 'yes', { label: 'yes: send it',
    reqs: ['guide-have'] }),
  e('guide-have', 'guide-build', 'no', { label: 'no guide yet',
    reqs: ['guide-build'] }),
  e('guide-build', 'host-guide', 'next'), e('host-guide', 'host-ok'),
  e('host-ok', 'host-guide', 'loop', { label: 'wrong: the client is ' +
    'told what to fix', reqs: ['verify-loop'] }),
  e('host-ok', 'host-check', 'yes', { label: 'yes', reqs: ['host-verify'] }),
  e('host-grant', 'host-set'),
  e('host-set', 'host-check'), e('host-check', 'host-revoke'),
  e('host-revoke', 'changes'),
  e('changes', 'adjust', 'yes', { label: 'yes',
    reqs: ['changes-loop'] }),
  e('adjust', 'free'),
  e('free', 'changes', 'loop', { label: 'round: fixed, client ' +
    'looks again', reqs: ['free-revision', 'changes-loop'] }),
  e('free', 'corder', 'no', { label: 'no: both rounds used',
    reqs: ['free-revision'] }),
  e('corder', 'changes', 'loop', { label: 'client may ask again',
    reqs: ['free-revision'] }),
  e('changes', 'floor2', 'no', { label: 'no: final version agreed',
    reqs: ['changes-loop'] }),
  e('floor2', 'build', 'loop', { label: 'below the floor: back to the ' +
    'build', reqs: ['floor-back'] }),
  e('floor2', 'live', 'yes', { label: 'yes: passing verdict',
    reqs: ['floor-built'] }),
  e('live', 'end'),
];
