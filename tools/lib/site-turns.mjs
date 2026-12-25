// The short line under each screen of a product's scroll turn. The
// screens are those the signed concept's motion names; the English is
// the writer's from the signed facts, the Arabic the Arabic seat's
// through the gate. A missing line is refused.
import fs from 'node:fs';
import path from 'node:path';
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { gateOnce } from './site-gate-lines.mjs';
import { arabicFirst } from './site-lines-arabic.mjs';
import { seatRepaired } from './site-seat.mjs';
import { pairedFaults } from './site-engine-check.mjs';
import { byCode, wants } from './scope-languages.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
/** The length a tour line aims at. */
const LINE_AIM = 140;
/** A tour line says what the screen does, never what comes of it. */
const OUTCOME = new RegExp('\\b(?:sav(?:e|es|ed|ing)|faster|boost\\w*'
  + '|increas\\w*|grow\\w*|reduc\\w*|improv\\w*)\\b'
  + '|(?:أسرع|يوفر|توفر|توفير|زيادة|تزيد|يزيد)', 'i');
const bare = (file) => file.replace(/\.\w+$/, '');

/** [{screen, product}] in the order the concept's motion names them. */
export function turnScreens(concept, products) {
  const motion = String(concept?.motion ?? '');
  const at = (id) => motion.search(new RegExp(`(?<![\\w-])${id}(?![\\w-])`));
  const named = list(concept?.screenIds).filter((id) => at(id) >= 0)
    .sort((a, b) => at(a) - at(b)).map((screen) => {
      const own = list(products).find((p) => list(p.screens)
        .some((file) => bare(file) === screen));
      if (!own) throw new Error(`site-turns: no product has ${screen}`);
      return { screen, product: own.name };
    });
  if (named.length === 0) return named;
  // a product the concept names no screen of (added after it) turns too
  const known = new Set(list(concept.screenIds));
  return [...named, ...list(products).filter((p) => !list(p.screens)
    .some((file) => known.has(bare(file)))).flatMap((p) => list(p.screens)
    .map((file) => ({ screen: bare(file), product: p.name })))];
}

/** What each screen's folder says it shows, where it says it. */
function shownOn(assets) {
  const out = new Map();
  for (const a of list(assets)) {
    const file = path.join(path.dirname(a.file), 'screens.json');
    if (!fs.existsSync(file)) continue;
    for (const s of JSON.parse(fs.readFileSync(file, 'utf8'))) {
      out.set(s.id, s.shows);
    }
  }
  return out;
}

const lineFaults = (f, id, text) => {
  if (!text) return [`${id}: has no line`];
  return [...(/[.!?؟]$/.test(text) ? [] : [`${id}: is not a whole sentence`]),
    ...(/\d/.test(text) ? [`${id}: holds a figure`] : []),
    ...(OUTCOME.test(text) ? [`${id}: promises a result`] : []),
    ...faultLines(copyFaults({ [id]: text }, f))];
};

/** Faults of the lines sent back, one for each id asked. */
const faultsOf = (f, ids, key, lang) => (lines) => ids.flatMap((id) => {
  const got = String(list(lines).find((l) => l[key] === id)?.[lang] ?? '')
    .trim();
  if (lang === 'ar' && !/[\u0600-\u06FF]/.test(got)) {
    return [`${id}: has no Arabic line`];
  }
  return lineFaults(f, id, got);
});

const asField = (faults) => faults.map((fault) => ({ field: 'lines', fault }));

const EN = 'You write one short line for each screen of a product tour on a '
  + 'UAE business website: what that screen does for the person using it, '
  + 'from the signed facts only. No figure, no promise of a result, never '
  + `the brand name alone. One sentence, aim at most ${LINE_AIM} characters. `
  + 'Answer one JSON object {"lines":[{"screen","en"}]}.';
const ASK = 'Write one short line for each screen of a product tour: what '
  + 'that screen does for the person using it. One sentence, aim at most '
  + `${LINE_AIM} characters, never the brand name alone. Answer one JSON `
  + 'object {"lines":[{"id","ar"}]}, one for each id given.';
const AR = 'You write Modern Standard Arabic for the lines of a product '
  + 'tour, meaning for meaning, addressing the reader in the plural, '
  + 'product names in Latin letters exactly. No claim the English does '
  + 'not make. Answer one JSON object {"lines":[{"id","ar"}]}.';

/** Each screen with what it shows and its product's words. */
function screenFacts(ctx, f, screens) {
  const shows = shownOn(ctx.order?.screenAssets ?? ctx.screenAssets);
  return screens.map((s) => ({ ...s, shows: shows.get(s.screen),
    about: list(f.products).find((p) => p.name === s.product)?.about }));
}

async function englishOf(ctx, f, screens) {
  const sent = screenFacts(ctx, f, screens);
  const faults = faultsOf(f, screens.map((s) => s.screen), 'screen', 'en');
  const said = await seatRepaired(ctx, { role: 'copywriter',
    step: 'turns-en', system: EN, facts: f, task: JSON.stringify(sent) },
  (a) => asField(faults(a.lines)));
  return screens.map((s) => said.lines
    .find((l) => l.screen === s.screen).en.trim());
}

async function arabicOf(ctx, f, english) {
  const sent = english.map((en, i) => ({ id: `turn-${i + 1}`, en }));
  const faults = faultsOf(f, sent.map((l) => l.id), 'id', 'ar');
  const said = await seatRepaired(ctx, { role: 'arabic-editor',
    step: 'turns-ar', system: AR, facts: f, task: JSON.stringify(sent) },
  (a) => asField([...faults(a.lines),
    ...pairedFaults(sent, a.lines, f.client)]));
  return { key: 'turns', step: 'turns', check: faults, lines: sent.map((l) =>
    ({ ...l, ar: said.lines.find((x) => x.id === l.id).ar })) };
}

/** No English: each line written in Arabic from what the screen shows. */
async function arabicFrom(ctx, f, screens) {
  const sent = screenFacts(ctx, f, screens)
    .map((s, i) => ({ id: `turn-${i + 1}`, ...s }));
  const ids = sent.map((l) => l.id);
  const { group } = await arabicFirst(ctx, f, { key: 'turns',
    step: 'turns-first-ar', system: ASK, task: JSON.stringify(sent),
    linesOf: (a) => list(a.lines), faults: faultsOf(f, ids, 'id', 'ar') });
  return group;
}

/** The lines written but not yet gated, and how to build the field from
 * the gate's answer; undefined for a concept with no scroll turn. */
export async function turnsDraft(ctx, f, concept) {
  const screens = turnScreens(concept, f.products);
  if (screens.length === 0) return undefined;
  const en = wants(f, 'en') ? await englishOf(ctx, f, screens) : [];
  const group = !wants(f, 'ar') ? undefined : wants(f, 'en')
    ? await arabicOf(ctx, f, en) : await arabicFrom(ctx, f, screens);
  return { group, build: (gated = []) =>
    screens.map((s, i) => ({ product: s.product, screen: s.screen,
      line: byCode(f, en[i], gated.find((g) => g.id === `turn-${i + 1}`)
        ?.ar.trim()) })) };
}

/** The `turns` field, gated on its own. */
export async function turnLines(ctx, f, concept) {
  const draft = await turnsDraft(ctx, f, concept);
  if (!draft) return undefined;
  if (!draft.group) return draft.build();
  const { key, lines, check } = draft.group;
  return draft.build(await gateOnce(ctx, key, lines, check));
}
