import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync,
  writeFileSync } from "node:fs";
import path from "node:path";
import { isDue } from "./dates";
import type { FieldRecord } from "./types";

function repoRootOf(start: string): string | null {
  let dir = path.resolve(start);
  while (!existsSync(dir)) dir = path.dirname(dir);
  dir = realpathSync(dir);
  for (;;) {
    if (existsSync(path.join(dir, ".git"))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function realOf(p: string): string {
  const full = path.resolve(p);
  let dir = full;
  while (!existsSync(dir)) dir = path.dirname(dir);
  return path.join(realpathSync(dir), path.relative(dir, full));
}

/**
 * The library goes outside every repository, or into the top folder
 * `library/` of one: nowhere else inside a repository.
 */
export function refuseInsideRepo(out: string): void {
  const root = repoRootOf(out);
  if (root === null) return;
  const abs = realOf(out);
  const lib = path.join(root, "library");
  if (abs !== lib && !abs.startsWith(lib + path.sep)) {
    throw new Error("the output folder is inside a repository but not " +
      "its top folder library/");
  }
}

const JUDGING =
  /\b(weak|poor|bad at|worst|terrible|awful|incompetent|scam|fraud|fake)\b/i;
const PHONE = /(\+?\d[\d\s().-]{8,}\d)/;
/** Arabic-Indic and Persian digits as 0 to 9, so a number is a number. */
const latin = (s: string) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (d) => String(d.charCodeAt(0) & 15));

/** A leader whose maps source keeps its identifier alone holds no
 * rating, no score, and no name or address that its own pages did not
 * give (named there, with where and when). */
function keepOnlyWhatIsKeepable(r: FieldRecord): void {
  for (const l of r.grades.flatMap((b) => [...b.leaders,
    ...b.independentsBeside])) {
    if (l.keptFrom !== "id-only") continue;
    const at = `leader ${l.placeId}`;
    if (l.score !== null) throw new Error(`${at}: a score is made from `
      + "a rating the maps source's terms do not let be kept");
    if (l.name !== null && l.name !== l.study?.name?.text) {
      throw new Error(`${at}: its name did not come from its own pages`);
    }
    if (l.evidence.some((e) => e.kind === "signals")) {
      throw new Error(`${at}: signals are made from a rating`);
    }
    const rating = l.evidence.find((e) => e.kind === "rating");
    if (rating && !rating.value.startsWith("not kept")) {
      throw new Error(`${at}: a rating is not kept`);
    }
    const place = l.evidence.find((e) => e.kind === "place");
    const own = l.study?.address;
    if (place && !place.value.startsWith("address not kept")
      && !(own && place.value.startsWith(own.text))) {
      throw new Error(`${at}: its address did not come from its own pages`);
    }
  }
}

/** What a record may hold: observations, not judgements; no private data. */
export function checkRecord(r: FieldRecord): void {
  keepOnlyWhatIsKeepable(r);
  const text = JSON.stringify(r.grades.flatMap((b) => [
    ...b.leaders, ...b.independentsBeside].map((l) => ({
    study: l.study, name: l.name, evidence: l.evidence.map((e) => e.value
      .replace(/"[a-z]+":[0-9.]+/g, "")) }))));
  const bad = JUDGING.exec(text);
  if (bad) throw new Error(`a record may not judge a business: "${bad[0]}"`);
  // A day (2026-01-15) is not a phone number: dates sit in every study.
  if (PHONE.test(latin(text).replace(/\d{4}-\d{2}-\d{2}/g, " "))) {
    throw new Error("a record holds no phone number");
  }
  if (!r.label.includes(r.readOn) || !r.label.includes(r.readAgainBy)) {
    throw new Error("a record carries its read date and its next date");
  }
}

export function recordPath(out: string, r: FieldRecord): string {
  return path.join(out, r.cityId, `${r.leafId}.json`);
}

export function writeRecord(out: string, r: FieldRecord): string {
  refuseInsideRepo(out);
  checkRecord(r);
  const file = recordPath(out, r);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(r, null, 2) + "\n");
  return file;
}

export interface Due { leafId: string; cityId: string; readAgainBy: string }

/** Every record whose day has come. */
export function listDue(out: string, today: string): Due[] {
  const found: Due[] = [];
  if (!existsSync(out)) return found;
  for (const city of readdirSync(out, { withFileTypes: true })) {
    if (!city.isDirectory()) continue;
    for (const f of readdirSync(path.join(out, city.name))) {
      if (!f.endsWith(".json")) continue;
      const r = JSON.parse(readFileSync(
        path.join(out, city.name, f), "utf8")) as FieldRecord;
      if (isDue(r.readAgainBy, today)) {
        found.push({ leafId: r.leafId, cityId: r.cityId,
          readAgainBy: r.readAgainBy });
      }
    }
  }
  return found.sort((a, b) => a.readAgainBy.localeCompare(b.readAgainBy));
}
