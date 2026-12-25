// Beside each release, on the host itself: what a later publish needs to
// take over from it, whichever order or access facts made it. It is read
// only when the block now in their file is not one this order wrote.
import { HostError } from "../adapter";
import { blockText, same } from "./block";
import { at, readFile } from "./folder";
import type { Forms } from "./forms";
import type { Folder, Seen } from "./look";
import { MARKER } from "./block";
import type { Switching } from "./engine";

/** A server's default rules serve no `.ht` file to visitors. */
export const RECORD = ".htmfrecord";
type Record = { id: string; print: string; forms: Forms; block: string;
  created: boolean };

const bytesOf = (s: string) => new TextEncoder().encode(s);

export async function writeRecord(i: Switching, f: Folder, block: string) {
  const bytes = bytesOf(JSON.stringify({ id: f.id, print: f.print,
    forms: i.state.forms ?? {}, block,
    created: i.state.created ?? false } satisfies Record));
  await i.site.ops.write(at(i.site, `${f.name}/${RECORD}`), bytes);
  if (!same(await readFile(i.site, `${f.name}/${RECORD}`), bytes)) {
    throw new HostError("refused-by-host",
      "the host did not save the file whole");
  }
}

const parsed = (b: Uint8Array | null): Record | null => {
  try {
    const r = JSON.parse(new TextDecoder().decode(b ?? undefined)) as Record;
    return r.id && r.print && r.forms && r.block ? r : null;
  } catch { return null; }
};

/** Takes the release now live into this order's record, so that the way
 * back leads to exactly it. False, with nothing written: there is no
 * record beside it, or the record does not match what is there. */
export async function takeOver(i: Switching, seen: Seen):
  Promise<boolean> {
  const [name, ...more] = seen.names;
  if (!name || more.length) return false;
  const rec = parsed(await readFile(i.site, `${name}/${RECORD}`));
  const mark = await readFile(i.site, `${name}/${MARKER}`);
  if (!rec || !same(mark, bytesOf(rec.id))
    || blockText(seen.bytes!, name) !== rec.block) return false;
  await i.copies.put(name, [{ path: "block", bytes: bytesOf(rec.block) }]);
  i.state.folders = [...(i.state.folders ?? []).filter((f) =>
    f.name !== name), { name, id: rec.id, print: rec.print }];
  i.state.history = [...(i.state.history ?? []).filter((n) => n !== name),
    name];
  i.state.forms = rec.forms;
  i.state.created = rec.created;
  delete i.state.unproved;
  i.save();
  return true;
}
