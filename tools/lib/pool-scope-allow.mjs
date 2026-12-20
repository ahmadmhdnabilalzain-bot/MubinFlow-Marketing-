// The scope allow-list (check 3 of the full pool audit): lines that
// only mention another service's work, correctly (a prohibition, a
// hand-off, a stop rule). Entries key on a quoted fragment of the line,
// never a line number, so edits elsewhere break nothing; an entry whose
// text is gone from its file is itself an item of the check.
//
// org/pool-scope-allow.json holds a note and may hold `allow` entries;
// every org/pool-scope-allow/*.json part holds more. An entry is
// { dir, file, text: [fragments], services: "all" | [ids], reason }.
import fs from "node:fs";
import path from "node:path";

const MAIN = "org/pool-scope-allow.json";
const PARTS = "org/pool-scope-allow";

const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

/** Every entry, with its path joined and its source recorded. */
export function allowEntries(root) {
  const files = [path.join(root, MAIN)];
  const dir = path.join(root, PARTS);
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir).sort()) {
      if (f.endsWith(".json")) files.push(path.join(dir, f));
    }
  }
  const out = [];
  for (const f of files.filter((x) => fs.existsSync(x))) {
    for (const e of readJson(f).allow ?? []) {
      out.push({ ...e, path: path.posix.join(e.dir ?? "", e.file ?? ""),
        from: path.relative(root, f), text: [].concat(e.text ?? []) });
    }
  }
  return out;
}

const covers = (e, svc) => e.services === "all"
  || (Array.isArray(e.services) && e.services.includes(svc));

/** True when an entry allows this line of this file for this service. */
export const isAllowed = (entries, file, line, svc) => entries.some(
  (e) => e.path === file && covers(e, svc)
    && e.text.some((t) => t && line.includes(t)));

/** Items for entries that are malformed or whose text is gone. */
export function staleItems(root, entries) {
  const out = [];
  for (const e of entries) {
    const tag = `${e.from}: ${e.path}`;
    if (!e.reason || !e.text.length || !e.services) {
      out.push(`${tag}: an allow entry needs text, services, reason`);
      continue;
    }
    const f = path.join(root, e.path);
    const body = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
    for (const t of e.text) {
      if (body === null || !t || !body.includes(t)) {
        out.push(`${tag}: allowed text is gone: "${t}"`);
      }
    }
  }
  return out;
}
