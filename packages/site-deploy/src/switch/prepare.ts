// Our folder for a release: made, filled, proved and recorded, all
// before anything of theirs is touched; and the old ones cleared away.
import { at, fill, newName, proofOf } from "./folder";
import { blockOf } from "./block";
import { redirecting, tellFaults } from "./forms";
import { look, ours, type Folder } from "./look";
import { writeRecord } from "./record";
import type { Release, Switching } from "./engine";

/** The folder filled for this build before, or a new one; its name is
 * on the order before anything is put in it. */
async function folderFor(i: Switching, print: string): Promise<Folder> {
  const was = (i.state.folders ?? []).find((f) => f.print === print
    && !i.state.history?.includes(f.name));
  if (was) return was;
  const made = { name: await newName(i.site), id: i.random(), print };
  i.state.folders = [...i.state.folders ?? [], made];
  i.save();
  return made;
}

/** Only a folder named on this order, with this order's marker, that no
 * block names; the last two that went live stay. */
export async function clearUp(i: Switching): Promise<void> {
  const named = (await look(i.site)).names;
  const stay = [...named, ...(i.state.history ?? []).slice(-2)];
  for (const f of i.state.folders ?? []) {
    if (stay.includes(f.name) || !await ours(i.site, f)) continue;
    await i.site.ops.remove(at(i.site, f.name));
    i.state.folders = i.state.folders!.filter((x) => x.name !== f.name);
    i.save();
  }
}

/** Fills and proves our folder, and keeps beside it and off the host
 * the block that will name it. Nothing of theirs is written. */
export async function prepare(i: Switching, r: Release):
  Promise<{ next: Folder; block: string } | { why: string }> {
  const forms = i.state.forms ?? {};
  const next = await folderFor(i, r.print);
  await fill(i.site, next.name, next.id, r.files);
  const base = `https://${i.domain}`;
  const bad = await proofOf(i.http, base, next.name, next.id, r.files)
    ?? await tellFaults(i.http, forms, next.name);
  if (bad) return { why: bad };
  const block = blockOf(next.name, r.redirects, redirecting(forms));
  // kept so that a later release can be taken back to this one
  await i.copies.put(next.name, [{ path: "block",
    bytes: new TextEncoder().encode(block) }]);
  await writeRecord(i, next, block);
  return { next, block };
}
