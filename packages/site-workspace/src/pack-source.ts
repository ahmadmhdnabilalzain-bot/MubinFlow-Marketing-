// A starter's files, read straight from the pack folders of the agent,
// bytes as they are (models, images, fonts). It is read-only and keeps
// the runner's confinement: the pack is named by its id, a path may not
// leave it, and no link is followed.
import {
  lstatSync, readdirSync, readFileSync, realpathSync,
} from "node:fs";
import path from "node:path";
import { WorkspaceRefusal } from "./confine";

export type PackDir = { id: string; dir: string };

/** What the seed needs of the packs. */
export type PackSource = {
  /** The files under `<pack>/<dir>`, relative to it, with sizes; null
   * if there is no such folder. Links are left out. */
  files(from: string): { rel: string; bytes: number }[] | null;
  /** The bytes of one of those files. */
  read(from: string, rel: string): Buffer;
};

const within = (root: string, p: string) =>
  p === root || p.startsWith(`${root}${path.sep}`);

/** The packs as a source: `from` is `<pack-id>/<dir>`. */
export function packSource(packs: PackDir[]): PackSource {
  const roots = new Map(packs.map((p) => [p.id, realpathSync(p.dir)]));
  const place = (from: string) => {
    const [id = "", ...rest] = from.split("/");
    const root = roots.get(id);
    if (!root || rest.length === 0 || rest.includes("..")) return null;
    try {
      const real = realpathSync(path.join(root, ...rest));
      return within(root, real) ? { root, real } : null;
    } catch { return null; }
  };
  const walk = (dir: string, rel: string,
    out: { rel: string; bytes: number }[]) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const r = rel === "" ? e.name : `${rel}/${e.name}`;
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) walk(abs, r, out);
      else if (e.isFile()) out.push({ rel: r, bytes: lstatSync(abs).size });
    }
  };
  return {
    files(from) {
      const p = place(from);
      if (!p || !lstatSync(p.real).isDirectory()) return null;
      const out: { rel: string; bytes: number }[] = [];
      walk(p.real, "", out);
      return out.sort((a, b) => a.rel.localeCompare(b.rel));
    },
    read(from, rel) {
      const p = place(from);
      const abs = p && path.join(p.real, ...rel.split("/"));
      if (!p || !abs || rel.split("/").includes("..")) {
        throw new WorkspaceRefusal("refused", "that path leaves its pack");
      }
      const real = realpathSync(abs);
      if (!within(p.root, real) || !lstatSync(real).isFile()
        || real !== abs) {
        throw new WorkspaceRefusal("refused", "that path leaves its pack");
      }
      return readFileSync(real);
    },
  };
}
