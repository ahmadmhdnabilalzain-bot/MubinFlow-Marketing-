// The previews: a built `dist/` copied once, under an id nobody can
// guess, for the tools to look at. A preview belongs to one client
// and task; it is a copy, so a later build does not change it. It is
// kept on disk with its owner, so any process of the host finds it.
import { randomBytes } from "node:crypto";
import {
  copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync,
  rmSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { MARKETING_PREVIEW_ID } from "@payroll/contract";
import { WorkspaceRefusal } from "./confine";
import { WORKSPACE_LIMITS } from "./limits";

type Meta = { client: string; task: string; at: number };

export type PreviewStoreConfig = {
  root: string;
  /** Where the tools reach the preview server, without a slash. */
  baseUrl: string;
  now?: () => number;
  /** 12 random bytes as hex; replaceable in tests. */
  newId?: () => string;
};

export class PreviewStore {
  private readonly now: () => number;
  private readonly newId: () => string;

  constructor(private readonly c: PreviewStoreConfig) {
    this.now = c.now ?? Date.now;
    this.newId = c.newId ?? (() => randomBytes(12).toString("hex"));
    mkdirSync(c.root, { recursive: true });
  }

  private dir(id: string) { return path.join(this.c.root, id); }

  /** The folder served for an id, or null if there is no such id. */
  siteDir(id: string): string | null {
    if (!MARKETING_PREVIEW_ID.test(id)) return null;
    const d = path.join(this.dir(id), "site");
    return existsSync(path.join(this.dir(id), "meta.json")) ? d : null;
  }

  /** Copies a built folder; its files are counted and its links are
   * refused. Returns the id, `pv_` and 24 hex. */
  register(client: string, task: string, dist: string): string {
    let top;
    try { top = lstatSync(dist); } catch { top = null; }
    if (top === null || !top.isDirectory()) {
      throw new WorkspaceRefusal("not-ready", "there is no built "
        + "folder: build first");
    }
    if (!existsSync(path.join(dist, "index.html"))) {
      throw new WorkspaceRefusal("not-ready", "the build made no "
        + "index.html: build first");
    }
    const id = `pv_${this.newId()}`;
    const site = path.join(this.dir(id), "site");
    const seen = { files: 0, bytes: 0 };
    mkdirSync(site, { recursive: true });
    try {
      this.copy(dist, site, seen);
    } catch (e) {
      rmSync(this.dir(id), { recursive: true, force: true });
      throw e;
    }
    const meta: Meta = { client, task, at: this.now() };
    writeFileSync(path.join(this.dir(id), "meta.json"), JSON.stringify(meta));
    return id;
  }

  private copy(from: string, to: string, seen: { files: number;
    bytes: number }): void {
    for (const e of readdirSync(from, { withFileTypes: true })) {
      const a = path.join(from, e.name);
      const b = path.join(to, e.name);
      if (e.isDirectory()) {
        mkdirSync(b, { recursive: true });
        this.copy(a, b, seen);
      } else if (e.isFile()) {
        seen.files += 1;
        seen.bytes += lstatSync(a).size;
        if (seen.files > WORKSPACE_LIMITS.maxDistFiles
          || seen.bytes > WORKSPACE_LIMITS.maxDistBytes) {
          throw new WorkspaceRefusal("over-size", "the built site is too "
            + `large to preview: ${WORKSPACE_LIMITS.maxDistFiles} files, `
            + `${WORKSPACE_LIMITS.maxDistBytes} bytes`);
        }
        copyFileSync(a, b);
      }
    }
  }

  /** Where the tools open a preview of this client and task, or null
   * if the id is not theirs. A task never sees another's preview. */
  resolve(client: string, task: string, id: string):
    { baseUrl: string } | null {
    if (this.siteDir(id) === null) return null;
    const m = JSON.parse(readFileSync(path.join(this.dir(id),
      "meta.json"), "utf8")) as Meta;
    if (m.client !== client || m.task !== task) return null;
    return { baseUrl: `${this.c.baseUrl}/${id}/` };
  }

  /** Whether the id is a preview and whose it is (null if none). */
  owner(id: string): { client: string; task: string } | null {
    if (this.siteDir(id) === null) return null;
    const m = JSON.parse(readFileSync(path.join(this.dir(id),
      "meta.json"), "utf8")) as Meta;
    return { client: m.client, task: m.task };
  }

  /** Removes previews older than `maxAgeMs`; returns how many. */
  prune(maxAgeMs: number): number {
    let n = 0;
    for (const id of readdirSync(this.c.root)) {
      const f = path.join(this.dir(id), "meta.json");
      if (!existsSync(f)) continue;
      const m = JSON.parse(readFileSync(f, "utf8")) as Meta;
      if (this.now() - m.at > maxAgeMs) {
        rmSync(this.dir(id), { recursive: true, force: true });
        n += 1;
      }
    }
    return n;
  }
}
