// Where an ingested file goes, and the source row the map needs for
// it to reach the service and segment asked for (LEDGER 4uv, 4tx).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { KNOWLEDGE_DIRS, KNOWLEDGE_FILES, groupsOf, ruleFor, servicesOf }
  from "./pool-map.mjs";

const TEXT = /\.(md|txt)$/;

/** Whether a repo path is a knowledge file of the pool. */
export const isKnowledge = (rel) => KNOWLEDGE_FILES.includes(rel)
  || (TEXT.test(rel) && KNOWLEDGE_DIRS.some((d) => rel.startsWith(`${d}/`)));

/** The file as git has it at HEAD, or null (new or untracked). */
export function headOf(root, rel) {
  try {
    return execFileSync("git", ["show", `HEAD:${rel}`], { cwd: root,
      stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28 });
  } catch { return null; }
}

/** { target, prior, inRepo }: the repo path the file takes, and what
 * was there before the change (null when nothing). A file already in a
 * knowledge folder of the repo is ingested where it sits, its prior
 * being git's copy; any other file is placed under docs/references. */
export function placeOf(root, file, service) {
  const abs = path.resolve(file);
  const rel = path.relative(root, abs).split(path.sep).join("/");
  if (!rel.startsWith("..") && isKnowledge(rel)) {
    return { target: rel, prior: headOf(root, rel), inRepo: true };
  }
  const base = path.basename(abs);
  if (!TEXT.test(base)) throw new Error(`${base}: only .md and .txt `
    + "files are knowledge");
  const target = `docs/references/${service}/${base}`;
  const f = path.join(root, target);
  return { target, inRepo: false,
    prior: fs.existsSync(f) ? fs.readFileSync(f) : null };
}

/** The services a request names: `common` is every service. */
export const wanted = (map, service) => service === "common"
  ? Object.keys(map.services) : [service];

/** Whether the map already seats the file as asked. */
function seated(map, rel, service, segment, root) {
  const rule = ruleFor(map.sources ?? [], rel);
  if (!rule) return false;
  if (service === "common" && rule.services !== "all") return false;
  const seats = groupsOf(rule, rel, root);
  return wanted(map, service).every((s) => seats.some((g) =>
    g.segment === segment && g.services.includes(s)));
}

/** The map with the row the file needs, or the same map when it needs
 * none. A row for a file that has a rule keeps what that rule says for
 * other services. Throws when the place cannot be had. */
export function withRow(map, rel, service, segment, root, as = map) {
  if (seated(as, rel, service, segment, root)) return map;
  const old = ruleFor(as.sources ?? [], rel);
  const row = service === "common" || !old
    ? { match: rel, services: service === "common" ? "all" : [service],
      segment }
    : { ...old, match: rel, services: [...new Set([...servicesOf(old),
      service])], in: { ...old.in, [service]: { ...old.in?.[service],
      segment } } };
  delete row.pattern;
  const rest = (map.sources ?? []).filter((r) => r.match !== rel);
  const next = { ...map, sources: [...rest, row] };
  if (!seated(next, rel, service, segment, root)) throw new Error(
    `${rel}: the map cannot seat it in ${service}/${segment}`);
  return next;
}
