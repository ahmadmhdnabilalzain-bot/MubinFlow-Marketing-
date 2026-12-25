import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkProduct } from './lib/product.mjs';

const ARTS = [{ id: 'calendar', inProduct: true },
  { id: 'post', inProduct: true }, { id: 'brief', inProduct: true },
  { id: 'price', inProduct: false }, { id: 'service-plan', inProduct: true },
  { id: 'routes', inProduct: true }, { id: 'update', inProduct: true }];
const STANDING = [
  { id: 'cal-release', basedOn: 'calendar', inProduct: true },
  { id: 'mandate', basedOn: null, inProduct: true },
  { id: 'old', basedOn: 'price', inProduct: false }];
const cls = (id, o = {}) => ({ id, kind: 'public', inProduct: true,
  level0: 'person', level1: 'person', level2: 'person', standing: null,
  person: 'client', ...o });
const CLASSES = [cls('publish'), cls('invoice', { inProduct: false }),
  cls('fix', { kind: 'live-change', level1: 'standing',
    level2: 'standing', standing: 'mandate' }),
  cls('send', { level1: 'standing', standing: 'cal-release' }),
  cls('hand-over', { kind: 'sent-to-client' })];
const SERVICES = [{ id: 'always', artifacts: ['post', 'brief', 'price'] },
  { id: 'social', artifacts: ['calendar'] },
  { id: 'standalone', artifacts: ['service-plan', 'update'] },
  { id: 'logo-identity', artifacts: ['routes'] }];
const LIFE = { artifacts: {
  calendar: { release: true, clientApproval: 'always' },
  post: { release: true, clientApproval: 'always' },
  brief: { release: true, clientApproval: 'none' },
  price: { release: false, clientApproval: 'none' },
  'service-plan': { release: true, clientApproval: 'always' },
  routes: { release: true, clientApproval: 'always' },
  update: { release: true, clientApproval: 'none' } } };
const doc = (artifact, when = 'always') => ({ artifact, when });
const scr = (o = {}) => ({ person: 'client', verb: 'release',
  documents: [doc('brief')], ...o });
const good = () => ({
  settings: { replies: { options: ['client', 'agents'], default: null,
    creates: 'cal-release', when: 'agents' },
  arabicCheck: { options: ['on', 'off'], default: 'on', note: 'Shown.' } },
  screens: {
    intake: scr(), recommendation: scr({ verb: 'approve',
      documents: [doc('post')] }), setup: scr(),
    terms: { person: 'client' },
    strategy: scr({ verb: 'approve', documents: [doc('post')] }),
    plan: scr({ verb: 'approve', documents: [doc('calendar', 'in-scope')],
      standing: ['cal-release'], charges: 'content-creating-budget',
      renews: true }),
    batch: scr({ documents: [doc('post')], actions: ['publish'] }),
    campaign: scr({ actions: ['publish'] }),
    queue: { person: 'named-on-class', persons: ['client'] },
    grant: { person: 'named-on-grant',
      grants: [{ standing: 'mandate', person: 'client' }] },
    change: scr({ verb: 'approve', documents: [doc('post')] }),
    library: { person: 'client', shows: ['preview'], leaves: 'posted' },
    flagged: { person: 'named-on-item', holds: ['never-automatic'] },
    link: { person: 'client' },
    switch: { person: 'client', on: 1, off: 2, default: 'on',
      level0: 'no approved plan' },
    order: scr({ verb: 'approve', documents: [doc('service-plan', 'in-scope')],
      charges: 'service-price', after: 'terms', starts: 'after-charge',
      refund: 'none' }),
    concepts: scr({ verb: 'choose', documents: [doc('routes', 'in-scope')] }),
    handover: scr({ documents: [doc('post')], actions: ['hand-over'] }),
    status: { person: 'client', shows: ['update'] },
  } });
const run = (fn = () => {}) => {
  const p = good();
  fn(p.screens, p);
  return checkProduct(p, ARTS, STANDING, CLASSES, SERVICES, LIFE);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);

test('a consistent file passes', () => {
  assert.deepEqual(run(), []);
});

test('a missing or unknown screen fails', () => {
  for (const id of ['link', 'intake', 'campaign', 'queue', 'grant',
    'change', 'strategy', 'terms', 'library']) {
    has(run((s) => { delete s[id]; }), `screen ${id}: missing`);
  }
  has(run((s) => { s.extra = {}; }), 'screen extra: not a known');
});

test('each screen names the person who performs it', () => {
  has(run((s) => { s.plan.person = 'operator'; }),
    'screen plan: person is not client');
  has(run((s) => { s.queue.person = 'client'; }),
    'screen queue: person is not named-on-class');
  has(run((s) => { s.grant.person = 'client'; }),
    'screen grant: person is not named-on-grant');
});

test('a document is known, in the product, released, with a when', () => {
  has(run((s) => { s.intake.documents[0].artifact = 'ghost'; }),
    'intake: "ghost" is not an artifact');
  has(run((s) => { s.setup.documents = [doc('price')]; }),
    'setup: "price" is not in the product');
  has(run((s) => { s.batch.documents[0].when = 'sometimes'; }),
    'when "sometimes"');
  has(run((s) => { s.plan.documents = []; }), 'plan: no documents');
  has(run((s) => { s.intake.verb = 'sign'; }),
    'verb "sign" is not one of confirm, approve, release, choose');
});

test('an approve gesture needs a document that is approved', () => {
  has(run((s) => { s.change.documents = [doc('brief')]; }),
    'is approved on the screen but needs no approval');
  has(run((s) => {
    s.change.documents = [doc('price')];
  }), 'is not released');
});

test('in-scope fits a service other than always, and only then', () => {
  has(run((s) => { s.plan.documents[0].when = 'always'; }),
    'does not fit service social');
  has(run((s) => { s.intake.documents[0].when = 'in-scope'; }),
    'does not fit service always');
  assert.deepEqual(run((s) => {
    s.intake.documents[0].when = 'new-campaign';
    s.setup.documents[0].when = 'first-or-changed';
  }), []);
});

test('the plan names known releases, charges and renews', () => {
  has(run((s) => { s.plan.standing = ['ghost']; }),
    '"ghost" is not a standing release');
  has(run((s) => { s.plan.standing = ['old']; }), '"old" is not in the');
  has(run((s) => { s.plan.documents = [doc('post')]; }),
    'based on a document not on the plan');
  has(run((s) => { s.plan.standing = []; }),
    'standing release "cal-release" is missing');
  has(run((s) => { s.plan.charges = 'x'; }), 'plan: charges');
  has(run((s) => { s.plan.renews = false; }), 'plan: renews');
  // no top-up is sold (no price by hand): the screen is unknown now
  has(run((s) => { s['top-up'] = { person: 'client' }; }),
    'screen top-up: not a known screen');
});

test('batch and campaign name person cells of known classes', () => {
  has(run((s) => { s.batch.actions = ['ghost']; }),
    'batch: "ghost" is not an action class');
  has(run((s) => { s.campaign.actions = ['invoice']; }),
    'campaign: "invoice" is not in the product');
  has(run((s) => { s.campaign.actions = ['send']; }),
    'campaign: "send" is not a person cell at level 1');
  has(run((s) => { s.batch.actions = []; }), 'batch: no actions');
});

test('a grant names a release the plan does not create', () => {
  has(run((s) => { s.grant.grants[0].standing = 'ghost'; }),
    'grant: "ghost" is not a standing release');
  has(run((s) => { s.grant.grants[0].standing = 'cal-release'; }),
    'is created by the plan');
  has(run((s) => { s.grant.grants[0].person = 'operator'; }),
    'made by operator but class fix names client');
});

test('every release in the product has a way to be created', () => {
  has(run((s) => { s.grant.grants = []; }),
    'standing release mandate: no screen creates it');
});

test('a live standing cell rests on a release the client made', () => {
  has(run((s) => { s.grant.grants[0].person = 'operator'; }),
    'class fix: standing "mandate" is not made by the client');
});

test('a person cell of an outward class has a screen', () => {
  has(run((s) => { s.queue.persons = ['operator']; }),
    'class send: no screen for its person cell');
  has(run((s) => { s.queue.persons = []; }), 'class fix: no screen');
  assert.deepEqual(run((s) => { s.queue.persons = ['client']; }), []);
});

test('the replies setting is chosen by the client, with no default', () => {
  has(run((s, p) => { delete p.settings; }), 'replies is missing');
  has(run((s, p) => { p.settings.replies.default = 'agents'; }),
    'default is not null');
  has(run((s, p) => { p.settings.replies.creates = 'mandate'; }),
    'not on the plan');
  has(run((s, p) => { p.settings.replies.when = 'x'; }),
    'is not an option');
  has(run((s, p) => { p.settings.replies.options = ['client']; }),
    'options are not');
});

test('the library only shows: no document, action, release or charge', () => {
  for (const k of ['documents', 'actions', 'standing', 'grants', 'verb',
    'charges', 'persons']) {
    has(run((s) => { s.library[k] = k === 'verb' ? 'release' : ['x']; }),
      `library: ${k} on a screen that only shows`);
  }
  has(run((s) => { s.library.shows = []; }), 'library: shows nothing');
  has(run((s) => { delete s.library.leaves; }), 'when a piece leaves');
  has(run((s) => { s.library.person = 'operator'; }),
    'screen library: person is not client');
});

test('the Arabic check is on or off, on by default', () => {
  has(run((s, p) => { delete p.settings.arabicCheck; }),
    'arabicCheck is missing');
  has(run((s, p) => { p.settings.arabicCheck.default = 'off'; }),
    'default is not on');
  has(run((s, p) => { p.settings.arabicCheck.options = ['on']; }),
    'options are not on and off');
  has(run((s, p) => { p.settings.arabicCheck.note = ''; }),
    'says nothing');
});

test('the switch is on for level 1, off for level 2, default on', () => {
  has(run((s) => { s.switch.on = 0; }), 'on is not level 1');
  has(run((s) => { s.switch.off = 1; }), 'off is not level 2');
  has(run((s) => { s.switch.default = 'off'; }), 'default is not');
  has(run((s) => { s.switch.level0 = ''; }), 'level0');
});

test('the service screens are all required', () => {
  for (const id of ['order', 'concepts', 'handover', 'status']) {
    has(run((s) => { delete s[id]; }), `screen ${id}: missing`);
  }
});

test('an order is paid before work starts, no refund, after the terms', () => {
  has(run((s) => { s.order.charges = 'x'; }),
    'order: charges is not "service-price"');
  has(run((s) => { delete s.order.starts; }),
    'order: work does not start after the charge');
  has(run((s) => { s.order.starts = 'on-approval'; }),
    'order: work does not start after the charge');
  has(run((s) => { s.order.refund = 'partial'; }),
    'order: refund is not "none"');
  has(run((s) => { s.order.after = 'plan'; }),
    'order: it does not come after the terms');
});

test('the handover screen lists person cells of known classes', () => {
  has(run((s) => { s.handover.actions = ['ghost']; }),
    'handover: "ghost" is not an action class');
  has(run((s) => { s.handover.actions = []; }), 'handover: no actions');
  has(run((s) => { s.handover.actions = ['send']; }),
    'handover: "send" is not a person cell at level 1');
});

test('the status screen only shows released, unapproved documents', () => {
  has(run((s) => { s.status.shows = []; }), 'status: shows nothing');
  has(run((s) => { s.status.shows = ['ghost']; }),
    'status: "ghost" is not an artifact');
  has(run((s) => { s.status.shows = ['service-plan']; }),
    'status: "service-plan" needs approval, so it is not a status');
  has(run((s) => { s.status.verb = 'release'; }),
    'status: verb on a screen that only shows');
});
