// The sections the rule reader is sent (LEDGER 5br, 5dt): the owner's
// rules of each service and the ban lists the door binds to it, whole
// and numbered, so a finding can name its rule's line. No page of the
// old pool. A section that is not sent whole is refused.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ruleSection, sha16 } from "./ledger-scope.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");

export const BATCH_CHARS = 400_000;

export class SectionRefusal extends Error {
  constructor(m) { super(`rule reader refused: ${m}`); }
}

const json = (root, f) => JSON.parse(
  fs.readFileSync(path.join(root, f), "utf8"));
const lines = (text) => text.split("\n").length;

/** The files of the door's modules for a service, outside the pool. */
function banFiles(root, service) {
  const table = json(root, "org/door-services.json");
  const ids = table.services[table.aliases[service] ?? service] ?? [];
  const mods = json(root, "org/model-door.json").modules;
  return mods.filter((m) => ids.includes(m.id)).flatMap((m) => m.files)
    .filter((f) => !f.startsWith("skills/")).map((f) => {
      const text = fs.readFileSync(path.join(root, f), "utf8");
      return { path: f, sha: sha16(text), text, lines: lines(text) };
    });
}

/** [{ id: "<service>/rules", sha, listed, files: [{ path, sha, lines,
 * text }] }]: each service's owner rules and its ban lists. */
export function sectionsOf(services, o = {}) {
  const root = o.root ?? ROOT;
  return [].concat(services).map((s) => {
    const r = ruleSection(root, s);
    if (!r) throw new SectionRefusal(`no owner rules for ${s}`);
    const files = [{ path: r.path, sha: r.sha, text: r.text,
      lines: lines(r.text) }, ...banFiles(root, s)];
    return { id: r.id, files, listed: files.map((f) => f.path),
      sha: sha16(files.map((f) => f.sha).join("")) };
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
