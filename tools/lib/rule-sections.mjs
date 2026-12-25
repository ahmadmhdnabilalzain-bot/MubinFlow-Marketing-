// The sections the rule reader is sent (LEDGER 5br, 5dt): the owner's
// rules of each service, one line each, numbered, so a finding can name
// its rule's line. A section that is not sent whole is refused.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ruleSection } from "./ledger-scope.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");

export const BATCH_CHARS = 400_000;

export class SectionRefusal extends Error {
  constructor(m) { super(`rule reader refused: ${m}`); }
}

/** [{ id: "<service>/rules", sha, files: [{ path, sha, lines, text }] }]
 * for the services. */
export function sectionsOf(services, o = {}) {
  return [].concat(services).map((s) => {
    const r = ruleSection(o.root ?? ROOT, s);
    if (!r) throw new SectionRefusal(`no owner rules for ${s}`);
    return { id: r.id, sha: r.sha, listed: [r.path], files: [{ path: r.path,
      sha: r.sha, text: r.text, lines: r.text.split("\n").length }] };
  });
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
