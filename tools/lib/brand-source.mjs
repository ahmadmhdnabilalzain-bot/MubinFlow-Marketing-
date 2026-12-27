// The brand source of a website job in code (LEDGER 4lu, 4lc). If the
// client has a brand we keep it: logo, colours, fonts and tone carry on
// and no concept or design changes them. With none, a logo job comes
// first: the website job records a linked logo order and waits for the
// logo to be delivered and approved. The twin of the contract's
// `marketing-brand-source.ts`.
import { conceptFingerprint } from './step-loop.mjs';
import { pickedIdOf } from './concept-set.mjs';
import { cardNext, onCardPath } from './card-path.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const HEX = /^[0-9A-F]{6}$/;
const FROM = ['client-upload', 'current-site'];
const up = (h) => String(h).replace(/^#/, '').toUpperCase();

/** The files of a kept logo, primary first: one file, a list, or a
 * legacy string joined by commas or semicolons (the twin of the
 * contract's `marketingLogoFiles`; am-9). */
export function logoFiles(file) {
  const parts = (Array.isArray(file) ? file : [file])
    .flatMap((f) => String(f ?? '').split(/[,;]/))
    .map((f) => f.trim()).filter((f) => f.length > 0);
  return [...new Set(parts)];
}

/** Whether a draft's logo is a kept one: any kept file, or a list or
 * joined string made only of kept files. */
export function logoKept(logo, kept) {
  const named = logoFiles(logo);
  const have = logoFiles(kept?.files ?? kept?.logo);
  return named.length > 0 && named.every((f) => have.includes(f));
}

/** Why a recorded brand source is not one; [] when it is. */
export function sourceShapeProblems(src) {
  if (src?.kind === 'none') return [];
  if (src?.kind !== 'existing') {
    return ['brand source: it is not "existing" or "none"'];
  }
  const out = [];
  if (logoFiles(src.logo?.file).length === 0
    || !FROM.includes(src.logo?.from)) {
    out.push('brand source: the logo has no file or no origin');
  }
  const cols = list(src.colours);
  if (cols.length === 0 || cols.some((c) => !HEX.test(c.hex)
    || !FROM.includes(c.from))) {
    out.push('brand source: the colours are not hex with an origin');
  }
  for (const k of ['fonts', 'tone']) {
    if (list(src[k]).some((x) => !FROM.includes(x.from))) {
      out.push(`brand source: a ${k} entry has no origin`);
    }
  }
  return out;
}

/** The conditions of the job that the brand source gives. */
export function brandConditions(order) {
  const s = order?.brand;
  return [...(s?.kind === 'existing' && s.confirmedByClient === true
    ? ['brand-is-existing'] : []),
  ...(s?.kind === 'none' ? ['brand-is-none'] : []),
  ...(order?.guidelinesOrdered === true
    ? ['brand-guidelines-ordered'] : [])];
}

/** The brand every concept and design keeps: the recorded one, or the
 * approved logo of the logo job; null while there is none. */
export function brandKept(order) {
  const s = order?.brand;
  if (s?.kind === 'existing') {
    const files = logoFiles(s.logo.file);
    return { logo: files[0], files,
      colours: s.colours.map((c) => up(c.hex)) };
  }
  const l = order?.logoJob;
  if (s?.kind === 'none' && l?.approved === true && l.file) {
    return { logo: l.file, colours: list(l.colours).map(up) };
  }
  return null;
}

/** Why a step with `needsBrandSource` is refused: no source recorded,
 * an existing brand the client has not confirmed, or none with no
 * logo delivered and approved (the logo job comes first). */
export function brandStartProblems(step, row, order) {
  if (row?.needsBrandSource !== true) return [];
  const s = order?.brand;
  if (!s) return [`${step}: no brand source is recorded`];
  const bad = sourceShapeProblems(s);
  if (bad.length) return bad.map((b) => `${step}: ${b}`);
  if (s.kind === 'existing' && s.confirmedByClient !== true) {
    return [`${step}: the client has not confirmed the existing brand`];
  }
  if (s.kind === 'none' && !brandKept(order)) {
    return [`${step}: there is no brand, so the logo job comes first; `
      + 'its logo is not delivered and approved'];
  }
  return [];
}

/** Why a logo job's result is refused as the brand: delivered, and
 * approved by the client. */
export function logoJobProblems(rec, order) {
  const out = [];
  if (order?.brand?.kind !== 'none') {
    out.push('logo job: the brand source is not "none"');
  }
  if (!rec?.file || list(rec.colours).length === 0
    || list(rec.colours).some((c) => !HEX.test(up(c)))) {
    out.push('logo job: no logo file or brand colours delivered');
  }
  if (rec?.approvedBy?.role !== 'client') {
    out.push('logo job: the client has not approved the logo');
  }
  return out;
}

/** Why a concept does not keep the brand (LEDGER 4lu): it carries the
 * recorded logo and every brand colour is in its palette. */
export function conceptBrandProblems(c, kept) {
  if (!kept) return [];
  const out = [];
  const have = new Set(list(c.palette).map(up));
  for (const h of kept.colours.filter((x) => !have.has(x))) {
    out.push(`concept ${c.id}: the brand colour ${h} is not in its `
      + 'palette; an existing brand is kept');
  }
  if (!logoKept(c.logo, kept)) {
    out.push(c.logo ? `concept ${c.id}: it replaces the logo; an `
      + 'existing brand is kept' : `concept ${c.id}: it does not carry `
      + 'the recorded logo');
  }
  return out;
}

/** Why the website design does not keep the brand. */
export function designBrandProblems(body, kept) {
  if (!kept) return [];
  const b = body?.brand;
  const out = [];
  if (!logoKept(b?.logo, kept)) {
    out.push(b?.logo ? 'website-design: it replaces the logo; an '
      + 'existing brand is kept' : 'website-design: it does not carry '
      + 'the recorded logo');
  }
  const have = new Set(list(b?.colours).map(up));
  for (const h of kept.colours.filter((x) => !have.has(x))) {
    out.push(`website-design: the brand colour ${h} is not in its `
      + 'palette; an existing brand is kept');
  }
  return out;
}

const made = (order, artifact) => list(order?.records)
  .some((r) => r.artifact === artifact);
const PICTURES = ['website-concept-pictures', 'website-visuals',
  'website-design', 'website-motion'];

const PREVIEW_CMD = 'node tools/visual-flow.mjs make <order.json> '
  + 'concept-preview --job-number <n>';

/** The step that shows the concepts as pages (LEDGER 4qe): due while no
 * concept-preview record stands for the concepts now filed. `conceptDoc`:
 * the filed concept document, `readDoc(file)` reads a recorded one. */
function previewDue(order, conceptDoc, readDoc) {
  // card path (4yg): the picture the owner picked is the preview
  if (pickedIdOf(order)) return false;
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'concept-preview');
  if (!rec) return true;
  let had = null;
  try { had = rec.files?.[0] ? readDoc?.(rec.files[0]) : null; } catch {
    // unreadable is told below: it is never "not needed"
  }
  if (rec.files?.[0] && readDoc && !had) return true;
  const now = conceptDoc ? conceptFingerprint(list(
    conceptDoc.body?.landingConcepts)) : null;
  return had && now ? had.body?.fingerprint !== now : false;
}

const previewStep = (own) => ({ step: 'concept-preview',
  command: PREVIEW_CMD, why: 'every concept gets a coded preview page, '
  + 'captured on desktop and phone and judged against the reference '
  + 'list (LEDGER 4qe) before '
  + `${own ? 'the creative director signs it off' : 'the pictures'}` });

/** The concept step once the council is recorded: the concepts, their
 * previews, then the creative director's approval (the senior seat of
 * org/approvals.json, LEDGER 4rd and 4qp: no person of ours), then the
 * picture steps. `readDoc(file)`: a recorded document or null. */
function afterCouncil(order, readDoc) {
  const signed = list(order.signed);
  if (!made(order, 'website-concept')) {
    return { step: 'website-concept', command: 'node tools/visual-flow.mjs'
      + ' make <order.json> website-concept --job-number <n>',
    why: 'the council is recorded: the creative director\'s team drafts '
      + 'the five landing concepts' };
  }
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'website-concept');
  const doc = rec?.files?.[0] ? readDoc?.(rec.files[0]) : null;
  if (!signed.includes('website-concept')) {
    // our own site: the previews are made first, so the director signs
    // off a concept that has been seen as a page (LEDGER 4qe)
    if (order.job === 'agency-only' && previewDue(order, doc, readDoc)) {
      return previewStep(true);
    }
    return { step: 'website-concept', why: 'the concept is recorded but '
      + 'is not signed off: the creative director approves it, no '
      + 'person of ours (LEDGER 4rd)' };
  }
  if (previewDue(order, doc, readDoc)) return previewStep(false);
  // live 3D is made in the build (LEDGER 5bb): its choice skips the
  // motion step, which never waits for a maker (WL-7)
  const still = order.motion?.motion === 'live-3d';
  const step = PICTURES.find((s) => !signed.includes(s)
    && !(still && s === 'website-motion'));
  return { step: step ?? 'website-build', why: 'the concept stands' };
}

/** What the website job does next: the intake and the brand first (the
 * logo job, a linked order, when there is no brand), then the floor
 * guidelines and the council, then the concepts and the director's
 * approval, then the picture steps. It reads what the order records. */
export function nextStep(order, floorReady = true, readDoc) {
  const s = order?.brand;
  if (!s) return { step: 'intake', why: 'the brand source is not recorded' };
  if (s.kind === 'none' && !brandKept(order)) {
    return { step: 'logo-job', order: order.logoOrder?.id,
      why: 'no brand: the logo job is delivered and approved first' };
  }
  if (onCardPath(order)) return cardNext(order);
  if (made(order, 'council-record')) return afterCouncil(order, readDoc);
  if (!floorReady) {
    return { step: 'floor-guidelines', command: 'node '
      + 'tools/floor-guidelines.mjs', why: 'the makers work from the '
      + 'floor guidelines (LEDGER 4mj): the council comes after them' };
  }
  return { step: 'council-record', why: 'the brand is settled' };
}
