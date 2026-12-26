// A social order opened from its order folder: order.json (its `social`
// block says the set), the signed client brief in docs/, and the client's
// own files it names. Nothing of any client is written in code.
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { DOSSIER } from './client-dossier.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const at = (file) => path.resolve(root, file);

/** The order folder a tool was given; refused aloud without one. */
export function folderArg(given, tool) {
  if (!given) throw new Error(`${tool}: name the order folder `
    + '(--order <folder>); there is no default order');
  return path.resolve(given);
}

/** The order of a folder, refused when it does not say its social set. */
export function socialOf(folder) {
  const order = read(path.join(folder, 'order.json'));
  const s = order.social;
  if (!s?.count || !s.perPeriod || !s.goals || !s.wordmark) {
    throw new Error(`${folder}: order.json "social" must say count, `
      + 'perPeriod, goals and wordmark');
  }
  return { order, social: s, client: order.client, id: order.orderId,
    business: s.business ?? order.names?.en };
}

const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
const light = (hex) => rgb(hex).reduce((n, x) => n + x, 0);
const chroma = (hex) => Math.max(...rgb(hex)) - Math.min(...rgb(hex));

/** The design brand from the order's colours: the darkest is the ground,
 * the lightest the ink, the most colourful the accent. */
export function brandFrom(name, colours) {
  const hex = colours.map((c) => c.hex);
  const by = (f) => [...hex].sort((a, b) => f(a) - f(b));
  return { name, colours: { ground: `#${by(light)[0]}`,
    ink: `#${by(light).at(-1)}`, accent: `#${by(chroma).at(-1)}` } };
}

/** The order's screens for its languages: every one for English; with
 * Arabic, only those with an Arabic twin and an Arabic label, because
 * nothing English sits in an Arabic frame. */
export function screensOf(social, languages = ['en']) {
  return (social.screens ?? []).filter((s) => !languages.includes('ar')
    || (s.fileAr && s.label.ar));
}

const marks = (w) => ({ onDark: fs.readFileSync(at(w.onDark), 'utf8'),
  onLight: fs.readFileSync(at(w.onLight), 'utf8') });

/** The client's signed Arabic brand sheet and the name kept in Latin
 * letters, when the order has them: the Arabic gate is told both. */
function arabicOf(folder, order) {
  const file = path.join(folder, 'docs/arabic-brand-sheet.json');
  const sheet = fs.existsSync(file) ? read(file) : undefined;
  return { ...(sheet?.envelope.status === 'signed-off'
    ? { arabicSheet: sheet.body } : {}),
  ...(order.names?.arKept ? { keptName: order.names.en } : {}) };
}

function signedBrief(folder) {
  const doc = read(path.join(folder, 'docs/client-brief.json'));
  if (doc.envelope.status !== 'signed-off') {
    throw new Error(`${folder}: the client brief is not signed off`);
  }
  return doc.body;
}

/** The brief the writer and the seats are given. */
async function briefFor(folder, o, languages) {
  const { briefOfBody } = await import(
    '../../packages/host-prod/src/social-ports.ts');
  const body = signedBrief(folder);
  const got = briefOfBody(body, o.client);
  const positioning = got.positioning ?? o.order.positioning?.brand;
  const proof = screensOf(o.social, languages).map((s) => ({
    say: `A real screen of the product, with made-up demo data: ${s.shows}`,
    source: s.file }));
  return { ...got, business: o.business, goals: o.social.goals, days: [],
    offer: o.social.offer ?? body.snapshot?.business,
    ...(positioning ? { positioning } : {}),
    claimRules: [...(got.claimRules ?? []),
      ...(positioning?.notYet ?? []).map((x) => x.say)],
    ...(languages ? { languages } : {}),
    facts: { ...got.facts,
      proof: [...(got.facts?.proof ?? []), ...proof] } };
}

/** Opens the folder's social order in `records` through the flow's own
 * doors. Only an order of our own says so: a client's is paid first. */
export async function openFolderOrder(records, folder, languages) {
  const ws = await import(
    '../../packages/worker-service/src/social-order-store.ts');
  const o = socialOf(folder);
  const { client, id, business, social, order } = o;
  await ws.openSocialOrder(records, { client, order: id, business,
    count: social.count, perPeriod: social.perPeriod, regulated: false,
    ...(social.oneByOne ? { oneByOne: true } : {}),
    ...(order.ownSite === true ? { ownOrder: true } : {}) });
  await ws.confirmSocialBrief(records, client, id,
    await briefFor(folder, o, languages));
  await records.put('social-brand', `${client}/${id}`, {
    ...brandFrom(business, order.brand.colours), product: social.product,
    wordmark: marks(social.wordmark),
    screens: screensOf(social, languages), ...arabicOf(folder, order) });
  return o;
}

/** The client's one profile (4zq) as the social order reads it: the file
 * the order names. What a comment teaches is written back to that file. */
export function folderProfile(records, folder, file) {
  const { order, client } = socialOf(folder);
  const where = at(file ?? order.profile.file);
  const held = () => read(where);
  return {
    get: async (kind, key) => kind === DOSSIER && key === client
      ? { ...held(), client } : records?.get(kind, key),
    put: async (kind, key, value) => {
      if (kind !== DOSSIER || key !== client) return;
      const tmp = `${where}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, `${JSON.stringify({ ...value, client }, null,
        1)}\n`);
      fs.renameSync(tmp, where);
    },
    // of the order's own records only its approved pieces are filed
    list: async (kind, prefix) => kind === 'social-order' && records
      ? records.list(kind, prefix) : [],
  };
}
