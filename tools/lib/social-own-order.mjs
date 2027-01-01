// The intake of our own social order: the agency is the client, so the
// order is built from our site's signed documents and nothing is typed
// by hand. One product to an order (4yy): three named pieces of it, made
// one at a time, goal brand awareness.
// No payment is taken (`ownOrder`); no publisher account is needed: the
// order ends when the approved pieces are handed over as files.
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { productsIn } from './one-product.mjs';
import { ownBrand, ownDesktop, ownScreens } from './social-own-brand.mjs';
import { fullName, pageFacts, setOf } from './social-own-products.mjs';
import { DOSSIER } from './client-dossier.mjs';
import { ownSite } from './own-site.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const PRODUCT = 'Insurance Brokers';
export const OWN = { client: 'mubinflow-social-1',
  order: 'mubinflow-social-1', product: PRODUCT,
  business: fullName(PRODUCT), goals: 'brand awareness', count: 3,
  perPeriod: { carousel: 1, motion: 1, cinematic: 1 } };

const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
const light = (hex) => rgb(hex).reduce((n, x) => n + x, 0);
const chroma = (hex) => Math.max(...rgb(hex)) - Math.min(...rgb(hex));

/** The design brand from the signed order's colours: the darkest is the
 * ground, the lightest the ink, the most colourful the accent. */
export function brandFrom(name, colours) {
  const hex = colours.map((c) => c.hex);
  const by = (f) => [...hex].sort((a, b) => f(a) - f(b));
  return { name, colours: { ground: `#${by(light)[0]}`,
    ink: `#${by(light).at(-1)}`, accent: `#${by(chroma).at(-1)}` } };
}

/** The signed brief and order of our site; refused when either is not
 * ours or not signed off. */
function signedSource() {
  const SOURCE = ownSite();
  const order = read(`${SOURCE}/order.json`);
  const doc = read(`${SOURCE}/docs/client-brief.json`);
  if (order.ownSite !== true) {
    throw new Error(`${SOURCE} is not our own order`);
  }
  if (doc.envelope.status !== 'signed-off') {
    throw new Error('the client brief is not signed off');
  }
  return { order, body: doc.body };
}

// A product as the snapshot writes it: "Name (what; more)". An older
// brief put a mark, "live;", before the words (5bk took it out).
const ENTRY = '\\((?:live; )?([^;)]+)';

/** What our product does, in the signed brief's own words. */
function offerOf(body) {
  const said = new RegExp(`${OWN.business} ${ENTRY}`)
    .exec(body.snapshot?.business ?? '')?.[1];
  if (!said) throw new Error('the signed brief does not say our offer');
  return { offer: `${OWN.business}: ${said}`.replace(': covers', ' covers') };
}

const briefOf = () => `signed client brief: ${ownSite()}`;
const WHOLE = /each product is a complete system for one sector[^.(]*/;

// what each product covers, in the signed brief's own words: its own
// entry, and what the brief says of every product
function covers(body) {
  const named = new RegExp(`(MubinFlow - [A-Z][A-Za-z ]+?) ${ENTRY}`, 'g');
  const all = WHOLE.exec(body.offerAndSalesProcess
    ?.competitivePosition ?? '')?.[0].trim();
  return [...(body.snapshot?.business ?? '').matchAll(named)]
    .flatMap(([, name, what]) => [
      { say: `${name}: ${what}`.replace(': covers', ' covers'),
        source: `${briefOf()}, snapshot.business` },
      ...(what.startsWith('covers') || !all ? [] : [{
        say: `${name}: ${all}`,
        source: `${briefOf()}, offerAndSalesProcess.competitivePosition` }])]);
}

// a promise of one product is not said of the other
const MARKETING_ONLY = /;? ?the client approves every piece of work[^.;]*/g;

/** The brief's facts for the one product: what it covers, what its page
 * in the signed copy says it does, and its real screens. */
export function ownFacts(facts, body, languages) {
  const { audience } = setOf(OWN.product);
  return { ...facts,
    audience: [{ say: audience, source: `${briefOf()}, products` }],
    pain: (facts.pain ?? []).map((p) => ({ ...p,
      say: p.say.replace(MARKETING_ONLY, '') })),
    offers: covers(body)
      .filter((o) => o.say.startsWith(OWN.business)),
    proof: [...pageFacts(OWN.product),
      ...ownScreens(OWN.product, languages).map((s) => ({
        say: 'A real screen of the '
        + `product, with made-up demo data: ${s.shows}`,
      source: s.file }))] };
}

/** True of a rule that names no product of ours but this set's own. */
const ours = (rule, name) => productsIn(rule).every((n) => n === name);

/** The signed brief read for one product alone (4yy): our other
 * products are taken out of what the social seats are told. */
export function oneProduct(read, name = OWN.business) {
  return { ...read, sector: String(read.sector ?? '').split(':')[0],
    claimRules: [...(read.claimRules ?? []).filter((r) => ours(r, name)),
      `Every piece of this set is about ${name} alone: no other product of `
      + 'ours is named, shown or hinted at',
      'An amount inside a labelled example screen is made-up demo data '
      + 'that shows the product at work, not a price of ours: such a '
      + 'screen may show it'] };
}

/** True where a test run would write a job filed in this checkout. */
const filedUnderTest = (at) => Boolean(process.env.NODE_TEST_CONTEXT
  || process.env.VITEST) && at.startsWith(path.join(root, path.sep));

/** Our own client's one profile (4zq), as the order of one product reads
 * it: the file the signed website order names, under this order's client
 * id. What a comment teaches is written back to that one file. */
export function ownProfile(records, file) {
  const named = read(`${ownSite()}/order.json`).profile;
  const at = path.resolve(root, file ?? named.file);
  const held = () => JSON.parse(fs.readFileSync(at, 'utf8'));
  return {
    get: async (kind, key) => kind === DOSSIER && key === OWN.client
      ? { ...held(), client: OWN.client } : records?.get(kind, key),
    put: async (kind, key, value) => {
      if (kind !== DOSSIER || key !== OWN.client) return;
      if (filedUnderTest(at)) {
        throw new Error(`a test may not write ${at}: give it a copy`);
      }
      const tmp = `${at}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, `${JSON.stringify({ ...value,
        client: named.client }, null, 1)}\n`);
      fs.renameSync(tmp, at);
    },
    // of the order's own records only its approved pieces are filed
    list: async (kind, prefix) => kind === 'social-order' && records
      ? records.list(kind, prefix) : [],
  };
}

/** Opens the order in `records` through the flow's own doors. */
export async function openOwnOrder(records, languages) {
  const ws = await import(
    '../../packages/worker-service/src/social-order-store.ts');
  const { briefOfBody } = await import(
    '../../packages/host-prod/src/social-ports.ts');
  const { order, body } = signedSource();
  const { client, order: id, business, goals, count, perPeriod } = OWN;
  await ws.openSocialOrder(records, { client, order: id, business, count,
    perPeriod, oneByOne: true, ownOrder: true, regulated: false });
  const read = oneProduct(briefOfBody(body, client));
  const { positioning } = setOf(OWN.product);
  const from = { ...read, ...offerOf(body), positioning,
    claimRules: [...read.claimRules,
      ...positioning.notYet.map((x) => x.say)],
    ...(languages ? { languages } : {}),
    facts: ownFacts(read.facts, body, languages) };
  await ws.confirmSocialBrief(records, client, id, { ...from, business,
    goals, days: [] });
  await records.put('social-brand', `${client}/${id}`,
    // our own wordmark and filed product screens, for the designed pieces
    { ...ownBrand(OWN.product, languages), desktop: ownDesktop(id),
      ...brandFrom(business, order.brand.colours) });
}
