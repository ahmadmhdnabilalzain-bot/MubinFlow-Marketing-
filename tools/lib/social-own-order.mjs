// The intake of our own social order: the agency is the client, so the
// order is built from our site's signed documents and nothing is typed
// by hand. Four named pieces, made one at a time, goal brand awareness.
// No payment is taken (`ownOrder`); no publisher account is needed: the
// order ends when the approved pieces are handed over as files.
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { ownBrand, ownScreens } from './social-own-brand.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const SOURCE = 'jobs/mubinflow-ae-site';
export const OWN = { client: 'mubinflow-social-1',
  order: 'mubinflow-social-1', business: 'MubinFlow - Marketing',
  goals: 'brand awareness', count: 4,
  perPeriod: { static: 1, carousel: 1, motion: 1, cinematic: 1 } };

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

/** What our product does, in the signed brief's own words. */
function offerOf(body) {
  const said = new RegExp(`${OWN.business} \\(live; ([^;)]+)`)
    .exec(body.snapshot?.business ?? '')?.[1];
  if (!said) throw new Error('the signed brief does not say our offer');
  return { offer: `${OWN.business} ${said}` };
}

const BRIEF = 'signed client brief: jobs/mubinflow-ae-site';

// what each product covers, in the signed brief's own words
function covers(said) {
  return [...said.matchAll(/(MubinFlow - [A-Z][A-Za-z ]+?) \(live; ([^;)]+)/g)]
    .map(([, name, what]) => ({ say: `${name} ${what}`,
      source: `${BRIEF}, snapshot.business` }));
}

/** The brief's facts with what is filed about our own products and the
 * proof we can show: the real screens, each said as what it shows. */
export function ownFacts(facts, body) {
  return { ...facts,
    offers: covers(body.snapshot?.business ?? ''),
    proof: [{ say: 'The client approves every piece of work and sees what '
      + 'was done and its cost.',
    source: `${BRIEF}, customers.idealCustomerObjection` },
    ...ownScreens().map((s) => ({ say: `A real screen of the product, with `
      + `made-up demo data: ${s.shows}`,
    source: 'docs/briefs/site-v3-client/screens/marketing/screens.json' }))] };
}

/** Opens the order in `records` through the flow's own doors. */
export async function openOwnOrder(records) {
  const ws = await import(
    '../../packages/worker-service/src/social-order-store.ts');
  const { briefOfBody } = await import(
    '../../packages/host-prod/src/social-ports.ts');
  const { order, body } = signedSource();
  const { client, order: id, business, goals, count, perPeriod } = OWN;
  await ws.openSocialOrder(records, { client, order: id, business, count,
    perPeriod, oneByOne: true, ownOrder: true, regulated: false });
  const read = briefOfBody(body, client);
  const from = { ...read, ...offerOf(body),
    facts: ownFacts(read.facts, body) };
  await ws.confirmSocialBrief(records, client, id, { ...from, business,
    goals, days: [] });
  await records.put('social-brand', `${client}/${id}`,
    // our own wordmark and filed product screens, for the designed pieces
    { ...ownBrand(), ...brandFrom(business, order.brand.colours) });
}
