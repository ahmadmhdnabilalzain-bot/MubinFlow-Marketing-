import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync,
  writeFileSync } from "node:fs";
import path from "node:path";
import { isDue } from "./dates";
import type { FieldRecord } from "./types";

/** The library is run data: never inside a git working tree. */
export function refuseInsideRepo(out: string): void {
  let dir = path.resolve(out);
  while (!existsSync(dir)) dir = path.dirname(dir);
  dir = realpathSync(dir);
  for (;;) {
    if (existsSync(path.join(dir, ".git"))) {
      throw new Error("the output folder is inside a repository; the " +
        "named leaders are never written there");
    }
    const up = path.dirname(dir);
    if (up === dir) return;
    dir = up;
  }
}

export function recordPath(out: string, r: FieldRecord): string {
  return path.join(out, r.cityId, `${r.leafId}.json`);
}

export function writeRecord(out: string, r: FieldRecord): string {
  refuseInsideRepo(out);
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
