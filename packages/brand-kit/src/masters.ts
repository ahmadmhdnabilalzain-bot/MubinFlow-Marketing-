// Size masters: marks drawn for small sizes. For an output of `px`
// the kit uses the master with the smallest maxPx that is >= px, or
// the main mark when no master reaches that far. The choice is kept
// with each file so the manifest can say which master made it.
import { place } from "./geometry";
import { layout } from "./lockups";
import { legibleCheck } from "./legible";
import type { Check } from "./checks";
import type { Identity } from "./types";

export const MAIN = "main";
export type Picked = { identity: Identity; master: string };

/** Every pixel size an icon, favicon or avatar file is made at. */
export const SERVED_PX = [16, 20, 29, 32, 40, 48, 58, 60, 80, 87, 120,
  152, 167, 180, 192, 196, 320, 400, 432, 512, 720, 1024, 1080];

export function masterFor(id: Identity, px: number): string {
  const listed = (id.masters ?? []).find((m) => m.serves?.includes(px));
  if (listed) return listed.id;
  const ms = (id.masters ?? []).filter((m) => m.maxPx >= px)
    .sort((a, b) => a.maxPx - b.maxPx);
  return ms[0]?.id ?? MAIN;
}

/** The identity with the mark drawn for `px`, and the master's name. */
export function pickMaster(id: Identity, px: number): Picked {
  const name = masterFor(id, px);
  const m = id.masters?.find((x) => x.id === name);
  if (!m) return { identity: id, master: MAIN };
  return { identity: { ...id, mark: { grid: m.grid, shapes: m.shapes } },
    master: name };
}

/** The master for a vector file: one marked `vector` that the size
 * rule picks at one of `sizes` (the first that does), else the main. */
export function pickVector(id: Identity, sizes: number[]): Picked {
  for (const px of sizes) {
    const m = id.masters?.find((x) => x.id === masterFor(id, px));
    if (m?.vector) return pickMaster(id, px);
  }
  return { identity: id, master: MAIN };
}

/** Each master, drawn legibly at the smallest size it serves. */
export function masterChecks(id: Identity): Check[] {
  return (id.masters ?? []).map((m) => {
    const served = [...new Set([...SERVED_PX, ...(m.serves ?? [])])]
      .filter((px) => masterFor(id, px) === m.id);
    if (!served.length) return { name: "master-legible", ok: true,
      detail: [`${m.id}: serves no output size`] };
    const px = Math.min(...served);
    const lk = layout(pickMaster(id, px).identity, "mark");
    const c = lk.content;
    const cmds = place(lk.items.flatMap((i) => i.cmds), 1, -c.x0, -c.y0);
    const r = legibleCheck(`master ${m.id}`, cmds, c.x1 - c.x0,
      c.y1 - c.y0, px);
    return { ...r, name: "master-legible" };
  });
}
