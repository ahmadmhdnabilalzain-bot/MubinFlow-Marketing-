// The sections the rule reader is sent (LEDGER 5br): the service's whole
// `rules` (the review bar gives the quality review its number and is not
// sent here) and the step's own subcategory (the pool's
// order steps, of the writing seat's packs when the job names one).
// Every file goes whole, numbered line by line, so a finding can name
// its rule's line; a file that is not sent whole is refused.
import { open, sha16 } from "./knowledge-pool.mjs";
import { ownedPacks, packOf } from "./pool-retrieve.mjs";

export const RULE_SEGMENTS = ["rules"];
export const STEP_SEGMENT = "order-steps";
export const BATCH_CHARS = 400_000;

export class SectionRefusal extends Error {
  constructor(m) { super(`rule reader refused: ${m}`); }
}

/** The step's subcategory: the order steps of the writing seat's own
 * packs; all of them when no seat is named or none is its own. */
function stepFiles(files, role, root) {
  const own = role ? ownedPacks(root, role) : new Set();
  const mine = files.filter((f) => f.path.includes(`/${role}/`)
    || own.has(packOf(f.path)));
  return mine.length ? mine : files;
}

/** [{ id: "<service>/<segment>", sha, files: [{ path, sha, lines,
 * text }] }] for the services, opened from the pool with their text. */
export function sectionsOf(services, o = {}) {
  const root = o.root;
  return [].concat(services).flatMap((s) => [...RULE_SEGMENTS,
    STEP_SEGMENT].map((seg) => {
    const g = open(s, seg, { ...(root ? { root } : {}), text: "all" });
    let files = g.files;
    if (seg === STEP_SEGMENT) files = stepFiles(files, o.role, root
      ?? process.cwd());
    return { id: g.segment, sha: sha16(files.map((f) => f.sha).join("")),
      listed: files.map((f) => f.path),
      files: files.map((f) => ({ path: f.path, sha: f.sha, text: f.text,
        lines: String(f.text ?? "").split("\n").length })) };
  }));
}

/** One file as it is sent: its path, then every line numbered. */
export function blockOf(f) {
  return `### ${f.path}\n${String(f.text).split("\n")
    .map((l, i) => `${i + 1}| ${l}`).join("\n")}\n`;
}

/** The sections cut into batches of whole files (a file is never cut),
 * in a fixed order, so the same prefix is cached from call to call. */
export function batchesOf(sections, max = BATCH_CHARS) {
  const out = [];
  const seen = new Set();
  let cur = { text: "", paths: [] };
  const flush = () => {
    if (cur.paths.length) out.push(cur);
    cur = { text: "", paths: [] };
  };
  for (const s of sections) {
    for (const f of s.files) {
      if (seen.has(f.path)) continue;
      seen.add(f.path);
      const block = blockOf(f);
      if (cur.text && cur.text.length + block.length > max) flush();
      cur.text += block;
      cur.paths.push(f.path);
    }
  }
  flush();
  return out;
}

/** Refuses unless every listed file of every section is in the batches,
 * whole: its every line, as the pool holds it. */
export function assertWhole(sections, batches) {
  if (!sections.length) throw new SectionRefusal("no section to read");
  const sent = batches.map((b) => b.text).join("");
  for (const s of sections) {
    const listed = s.listed ?? s.files.map((f) => f.path);
    for (const p of listed) {
      const f = s.files.find((x) => x.path === p);
      if (!f || typeof f.text !== "string" || !f.text.trim()) {
        throw new SectionRefusal(`${s.id}: ${p} has no text, so the `
          + "section is not sent whole");
      }
      if (!sent.includes(blockOf(f))) throw new SectionRefusal(
        `${s.id}: ${p} is not sent whole`);
    }
  }
}
