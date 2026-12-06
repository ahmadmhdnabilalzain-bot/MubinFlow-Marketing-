// Shared by the tests: the footage set, a work folder, and the
// folder the frames to look at are kept in (outside the repository).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll } from "vitest";
import { makeSet, type Set } from "./set";

export const OUT = path.join(os.tmpdir(), "edit-proof-out");

export function work(name: string): string {
  const d = path.join(OUT, name);
  fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(d, { recursive: true });
  return d;
}

export let SET: Set = {};

/** Registers the one-time render of the whole set. */
export function useSet(): void {
  beforeAll(async () => { SET = await makeSet(); });
}

/** A one-clip-per-source timeline over the set, for the bench. */
export function plain(ids: string[], extra: Record<string, unknown> = {},
  len = 2.5, from = 0) {
  return { canvas: { width: 480, height: 270, fps: 30 },
    sources: ids.map((id) => ({ id, path: SET[id] as string })),
    tracks: [{ id: "v1", kind: "video", items: ids.map((id) => ({
      id: `c-${id}`, source: id, in: from, out: from + len })) }], ...extra };
}
