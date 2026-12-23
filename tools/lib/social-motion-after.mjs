// The steps that run after, or beside, a reel's film (LEDGER 4vy,
// capability reach): an alpha delivery of the motion alone, the loop
// check of the film, a batch of films from one template and data rows,
// and the plan of a dialogue shot. Each returns `{ files, record }`:
// the files it kept in `dir` and what the film record says of it, or
// `{ error }` in words. Run under tsx.
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;
const studioDir = new URL('../../packages/studio/', import.meta.url)
  .pathname;
const MAX_ROWS = 5;

/** A composition file the studio can read: it must sit one folder
 * below the studio root so `../assets/...` finds the fonts and plate. */
function tempComp(comp, name) {
  const dir = path.join(studioDir, 'compositions');
  fs.mkdirSync(dir, { recursive: true });
  // its own file: another piece of the same words removes only its own
  const file = path.join(dir, `_order-${name}-${randomUUID().slice(0, 8)}`
    + '.json');
  fs.writeFileSync(file, JSON.stringify(comp));
  return file;
}

const hashOf = (v) => createHash('sha256').update(JSON.stringify(v))
  .digest('hex').slice(0, 12);

const ALPHA_EXT = { 'webm-vp9': 'webm', 'prores-4444': 'mov' };

/** The motion alone, with no plate, as a clear WebM (VP9) or a ProRes
 * 4444 MOV: the deliverable a client lays over their own footage. */
export async function alphaOut({ comp, id, dir, kind = 'webm-vp9' }) {
  const ext = ALPHA_EXT[kind];
  if (!ext) return { error: `alpha kind "${kind}" is not made` };
  // a clear delivery has no plate and no finish chain (the studio's
  // alpha path takes one sample a frame and no finish steps)
  const { finish: _finish, ...rest } = comp;
  const clear = { ...rest, sources: comp.sources.filter((s) =>
    s.kind !== 'photograph'), tracks: comp.tracks.filter((t) =>
    t.id !== 'under') };
  const file = tempComp(clear, `alpha-${hashOf(clear)}`);
  const name = `${id}-alpha.${ext}`;
  const out = path.join(dir, name);
  try {
    const { renderFile } = await import(pkg('studio/src/render.ts'));
    await renderFile(file, out, { transparent: kind });
    return { files: [name], record: { file: name, kind,
      bytes: fs.statSync(out).size } };
  } catch (e) { return { error: String(e.message) };
  } finally { fs.rmSync(file, { force: true }); }
}

/** The loop check of the film: the seam and the direction, measured. */
export async function loopOf({ film }) {
  try {
    const { loopCheck } = await import(pkg('video-tools/src/index.ts'));
    const r = await loopCheck(film);
    return { files: [], record: { seam: r.seam.verdict,
      direction: r.direction.verdict, seamStep: r.seamStep,
      usualStep: r.usualStep, findings: [...r.seam.findings,
        ...r.direction.findings].map((f) => f.message ?? String(f)) } };
  } catch (e) { return { error: String(e.message) }; }
}

/** The reasons a batch cannot be made; [] when it can. */
export function batchRefusal(batch, props) {
  if (!batch || !Array.isArray(batch.rows) || !batch.rows.length
    || batch.rows.length > MAX_ROWS) {
    return [`batch is { rows }: one to ${MAX_ROWS} rows, each an `
      + 'object with an id and a value for every {{key}} in the props'];
  }
  const holes = [...JSON.stringify(props).matchAll(/\{\{(\w+)\}\}/g)]
    .map((m) => m[1]);
  return holes.length ? [] : ['batch needs at least one {{key}} hole in '
    + 'the motion props for the rows to fill'];
}

/** One film for each data row, from the same template: the motion's
 * props hold {{key}} holes, each row gives their values. */
export async function batchOf({ comp, batch, id, dir }) {
  const file = tempComp(comp, `batch-${id}-${hashOf(comp)}`);
  const out = fs.mkdtempSync(path.join(dir, `.batch-${id}-`));
  try {
    const { runBatch } = await import(pkg('studio/src/batch/index.ts'));
    const r = await runBatch({ templateFile: file, rows: batch.rows,
      outDir: out });
    const files = [];
    for (const row of r.manifest.rows.filter((x) => x.status === 'done')) {
      const name = `${id}-${row.id}.mp4`;
      fs.copyFileSync(path.join(out, row.file), path.join(dir, name));
      files.push(name);
    }
    const rows = r.manifest.rows.map((x) => ({ id: x.id,
      status: x.status, ...(x.error ? { error: x.error } : {}) }));
    return files.length === batch.rows.length ? { files,
      record: { rows } } : { error: `batch rows not made: ${rows
      .filter((x) => x.status !== 'done').map((x) => `${x.id} `
        + `${x.status} ${x.error ?? ''}`).join('; ')}` };
  } catch (e) { return { error: String(e.message) };
  } finally {
    fs.rmSync(file, { force: true });
    fs.rmSync(out, { recursive: true, force: true });
  }
}

/** Fills the {{keys}} of a motion's props from one row (the first row
 * for the piece's own film). */
export async function fillProps(props, row) {
  const { fillTemplate } = await import(pkg('studio/src/batch/index.ts'));
  return fillTemplate(props, row);
}

/** The plan of a dialogue shot: the take fitted to the line before any
 * spend, and, when the order holds the client's locked speaker, the one
 * call planned (nothing is sent). */
export async function dialogueOf({ dialogue, speaker }) {
  try {
    const mg = await import(pkg('media-gen/src/index.ts'));
    const fit = mg.fitDialogue(String(dialogue.line ?? ''), {});
    if ('ok' in fit) return { error: fit.message };
    if (!speaker) return { files: [], record: { fit, planned: false,
      needs: 'the client\'s locked speaker (pictures) and the line\'s '
        + 'voice file; none is on this order, so no call is planned' } };
    const plan = mg.planDialogueShot({ scene: dialogue.scene ?? '',
      line: dialogue.line, voice: speaker.voice, speaker,
      check: { notes: [], sections: [] } });
    return 'ok' in plan ? { error: plan.message }
      : { files: [], record: { fit: plan.fit, planned: true } };
  } catch (e) { return { error: String(e.message) }; }
}
