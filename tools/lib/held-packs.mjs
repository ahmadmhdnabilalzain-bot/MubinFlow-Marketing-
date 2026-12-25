// The packs that hold one agent's work: its own, then each shared pack
// that org/packs.json marks `heldBy` that agent. Their templates,
// examples and never-list sources are the agent's.
import fs from 'node:fs';
import path from 'node:path';

export const heldBy = (packs, id) => Object.keys(packs ?? {})
  .filter((p) => packs[p].heldBy === id).sort();

export const packsOf = (packs, id) => [id, ...heldBy(packs, id)];

/** The pack of `id` that has the template of `artifact`, else its own. */
export function templatePack(root, packs, id, artifact) {
  const found = packsOf(packs, id).find((p) => fs.existsSync(
    path.join(root, `skills/${p}/templates/${artifact}.md`)));
  return found ?? id;
}

/** Whether a never-list or class row is drawn from a pack of `id`. */
export const fromPacks = (packs, id) => (row) => packsOf(packs, id)
  .some((p) => (row.from ?? []).includes(`skills/${p}/SKILL.md`));
