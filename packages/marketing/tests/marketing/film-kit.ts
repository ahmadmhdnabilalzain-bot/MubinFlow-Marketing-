// For the tests of 4wj: a film of 600 MiB made sparse on disk (never
// committed), and a measure of how much the process's memory grows
// while something runs.
import { mkdtemp, open } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const MiB = 1024 * 1024;
export const FILM = 600 * MiB;

/** A sparse file of `size` bytes that begins as an mp4 does; the
 * folder is under the system's temp folder. */
export async function sparseFilm(size = FILM, name = "film.mp4") {
  const dir = await mkdtemp(join(tmpdir(), "film-"));
  const path = join(dir, name);
  const fh = await open(path, "w");
  const head = Buffer.from([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69,
    0x73, 0x6f, 0x6d]);
  await fh.write(head, 0, head.length, 0);
  await fh.write(Buffer.from([1, 2, 3]), 0, 3, size - 3);
  await fh.close();
  return { dir, path, size };
}

/** The most the process's memory grew while `run` ran, in bytes. */
export async function growth(run: () => Promise<unknown>) {
  global.gc?.();
  const base = process.memoryUsage();
  let peak = 0;
  const tick = setInterval(() => {
    const m = process.memoryUsage();
    peak = Math.max(peak, m.rss - base.rss,
      m.arrayBuffers - base.arrayBuffers);
  }, 10);
  try { await run(); } finally { clearInterval(tick); }
  return peak;
}
