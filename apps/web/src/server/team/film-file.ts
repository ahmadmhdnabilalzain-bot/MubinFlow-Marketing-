// A social order's film, for the team to watch: the file the queue item
// names, and only while its bytes are those the item is about.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import type { Seat } from "../seat";
import { teamFilmPath, teamQueue } from "./queue";

const seen = new Map<string, string>();

async function shaOf(file: string): Promise<string> {
  const s = await stat(file);
  const key = `${file}|${s.size}|${s.mtimeMs}`;
  const had = seen.get(key);
  if (had) return had;
  const h = createHash("sha256");
  for await (const part of createReadStream(file)) h.update(part);
  const sha = h.digest("hex");
  seen.set(key, sha);
  return sha;
}

/** The path and size of the item's film; null where there is none. */
export async function itemFilm(seat: Seat, id: string) {
  const item = (await teamQueue(seat))?.find((i) => i.id === id);
  const f = item?.film;
  if (!item || !f || !("sha" in f)) return null;
  const file = await teamFilmPath(seat, item.client, f.order, f.name);
  if (!file || await shaOf(file) !== f.sha) return null;
  return { file, name: f.name, size: (await stat(file)).size };
}
