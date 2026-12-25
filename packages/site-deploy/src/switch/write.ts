// Writing the client's `.htaccess`. The bytes go to a file beside it
// first and are read back whole before theirs is touched; theirs is
// replaced by a rename where the host can, else written and read back.
// What was there is kept by the sum of its bytes, so that no later copy
// lands on an earlier one.
import { HostError } from "../adapter";
import { findBlocks, halfOf, same } from "./block";
import { at, readFile, type Root } from "./folder";
import { shaOf } from "./hash";
import type { Switching } from "./engine";

import { HTACCESS, look } from "./look";

export { HTACCESS };
/** Ours, beside theirs, while a write is checked. */
export const BESIDE = ".htmfnew";

/** Their file may be cut short and could not be put back. */
export class Lost extends Error {
  constructor() { super("your .htaccess could not be put back"); }
}

const clear = async (r: Root) => {
  if (await readFile(r, BESIDE) !== null) await r.ops.remove(at(r, BESIDE));
};

/** Writes `bytes` as their `.htaccess`, or takes the file away. False:
 * it no longer read as `seen` when the moment to write came. */
export async function putHtaccess(r: Root, bytes: Uint8Array | null,
  seen?: Uint8Array | null): Promise<boolean> {
  const path = at(r, HTACCESS);
  const moved = async () => seen !== undefined
    && !same(await readFile(r, HTACCESS), seen);
  if (!bytes) {
    if (await moved()) return false;
    if (await readFile(r, HTACCESS) !== null) await r.ops.remove(path);
    return true;
  }
  try {
    await r.ops.write(at(r, BESIDE), bytes);
    if (!same(await readFile(r, BESIDE), bytes)) throw new HostError(
      "refused-by-host", "the host did not save the file whole");
    if (!r.ops.replace) await clear(r);
    if (await moved()) return false;
    if (r.ops.replace) await r.ops.replace(at(r, BESIDE), path);
    else await r.ops.write(path, bytes);
    return true;
  } finally {
    // tidying is never a reason to fail a write
    await clear(r).catch(() => undefined);
  }
}

/** Puts `before` back and reads it; `Lost` when the host will not. */
export async function restore(r: Root, before: Uint8Array | null) {
  try {
    await putHtaccess(r, before);
    if (same(await readFile(r, HTACCESS), before)) return;
  } catch { /* said below */ }
  throw new Lost();
}

/** What a write is about to do, kept off the host and noted on the
 * order before it is done. */
export async function note(i: Switching, name: string,
  before: Uint8Array | null, sent: Uint8Array) {
  if (before?.length) await i.copies.put(`was-${shaOf(before)}`,
    [{ path: "before", bytes: before }]);
  await i.copies.put(`${name}-write`, [{ path: "sent", bytes: sent }]);
  i.state.pending = name;
  i.state.was = before === null ? null : shaOf(before);
  i.save();
}
export const done = (i: Switching) => {
  delete i.state.pending;
  delete i.state.was;
  i.save();
};

/** The bytes from before the pending write; undefined: not held. */
async function kept(i: Switching): Promise<Uint8Array | null | undefined> {
  const { was } = i.state;
  if (was === null || was === undefined) return was;
  if (was === shaOf(new Uint8Array())) return new Uint8Array();
  return (await i.copies.get(`was-${was}`))?.[0]?.bytes;
}

/** A write of ours that broke off, leaving their file empty or cut
 * short, is put right from what was kept. Only the one write not yet
 * read back can have broken off: at any other time a short file is the
 * client's own. "lost": it could not be put back, and stays noted. */
export async function mendHalf(i: Switching):
  Promise<"mended" | "lost" | null> {
  if (!i.state.pending) return null;
  const sent = (await i.copies.get(`${i.state.pending}-write`))?.[0]?.bytes;
  const before = await kept(i);
  const now = await readFile(i.site, HTACCESS);
  const broke = now !== null && sent !== undefined && !same(now, sent)
    && (halfOf(now, sent) || findBlocks(now).broken)
    && !(before !== undefined && same(now, before));
  if (broke) {
    if (before === undefined) return "lost";
    try { await restore(i.site, before); } catch { return "lost"; }
  }
  await clear(i.site).catch(() => undefined);
  done(i);
  return broke ? "mended" : null;
}

/** The one write: `plan` of the file as it is now; null takes it away,
 * undefined leaves it. Planned again when it changed under our hand.
 * True when it reads as planned. */
export async function replace(i: Switching, name: string,
  plan: (rest: Uint8Array, names: string[]) => Uint8Array | null | undefined):
  Promise<boolean> {
  for (let n = 0; n < 3; n++) {
    const seen = await look(i.site);
    if (seen.broken) return false;
    const next = plan(seen.rest, seen.names);
    if (next === undefined) return false;
    if (next) await note(i, name, seen.bytes, next);
    let fault: unknown;
    try {
      // read again just before the write
      if (!await putHtaccess(i.site, next, seen.bytes)) continue;
    } catch (e) { fault = e; }
    const after = await readFile(i.site, HTACCESS);
    if (same(after, next)) {
      done(i);
      return true;
    }
    // ours did not arrive whole; if it cannot be put back, it stays noted
    if (after && next && !same(after, seen.bytes)
      && (halfOf(after, next) || findBlocks(after).broken)) {
      await restore(i.site, seen.bytes);
    }
    done(i);
    if (fault) throw fault;
  }
  return false;
}
