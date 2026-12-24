// The workspace of one task, and what is done in it: write, read,
// list, remove, seed, install, build, preview. Each (client, task) has
// one folder under the root; every act is counted against the task's
// limits (failed ones too); one act at a time runs in a workspace.
import {
  existsSync, mkdirSync, readFileSync, renameSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  MARKETING_IMPORT_EXTENSIONS, type MarketingWorkspaceInput,
} from "@payroll/contract";
import {
  checkLockfile, checkManifest, checkPackage, withPackages, type Pkg,
} from "./allowlist";
import { folderName, resolveIn, segmentsOf, WorkspaceRefusal, type RefusalCode }
  from "./confine";
import {
  DEFAULT_IMPORTS, JOB_SECONDS, WORKSPACE_LIMITS, type TaskLimits,
} from "./limits";
import { lookBeforeBuild, record, shaOf } from "./look";
import { missingFor } from "./needs";
import { packSite, type PackReply } from "./pack-preview";
import type { PreviewStore } from "./previews";
import { readBuilt, type BuiltFile } from "./built-files";
import { FRAME_SHAPE, frameFiles, weightsOf,
  type FrameShape } from "./frame-set";
import { tail, type BuildRunner } from "./runner";
import { seed, type PackSource } from "./seed";
import { WorkspaceTree } from "./tree";

export type Ctx = { client: string; task: string };
export type Reply =
  | { ok: true; n: number; data: Record<string, unknown> }
  | { ok: false; n: number; code: RefusalCode; message: string };

export type ServiceDeps = { root: string; runner: BuildRunner;
  previews: PreviewStore; packs: PackSource; limits: TaskLimits;
  frameShape?: FrameShape };

type Used = { calls: number; builds: number; installs: number;
  previews: number; imports: number };
const NONE: Used = { calls: 0, builds: 0, installs: 0, previews: 0,
  imports: 0 };
type Counted = MarketingWorkspaceInput["act"];

export class SiteWorkspace {
  private readonly queue = new Map<string, Promise<unknown>>();

  constructor(private readonly d: ServiceDeps) {}

  private home(c: Ctx) {
    return path.join(this.d.root, folderName(c.client), folderName(c.task));
  }

  /** Where the tools open a preview of this task, or null. */
  resolvePreview(client: string, task: string, id: string) {
    return this.d.previews.resolve(client, task, id);
  }

  /** Whether the url lies in a preview of this client and task. */
  ownsUrl(client: string, task: string, url: string): boolean {
    // judged as a browser would open it, `..` and `%2e` resolved
    if (!URL.canParse(url)) return false;
    const at = new URL(url).href;
    const id = /^https?:\/\/[^/]+\/(pv_[0-9a-f]{24})\//.exec(at)?.[1];
    const base = id ? this.resolvePreview(client, task, id) : null;
    return base !== null && at.startsWith(new URL(base.baseUrl).href);
  }

  /** One act, after the previous act on the same workspace is done. */
  act(c: Ctx, call: MarketingWorkspaceInput): Promise<Reply> {
    if (call.act === "import") {
      return Promise.resolve(refuse(0, new WorkspaceRefusal("bad-input",
        "an import brings bytes: it goes through putBytes")));
    }
    return this.serial(c, call.act, (tree) => this.dispatch(c, tree, call));
  }

  /** Copies bytes (a client file the host read) to `rel`, counted as
   * an import. The host has judged the file; the tree confines it. */
  putBytes(c: Ctx, rel: string, bytes: Uint8Array): Promise<Reply> {
    return this.serial(c, "import", async (tree) => {
      const ext = /\.([A-Za-z0-9]+)$/.exec(rel)?.[1]?.toLowerCase();
      if (!(MARKETING_IMPORT_EXTENSIONS as readonly string[])
        .includes(ext ?? "")) {
        throw new WorkspaceRefusal("bad-input", "this file type is not "
          + `imported: ${MARKETING_IMPORT_EXTENSIONS.join(" ")}`);
      }
      tree.writeBytes(rel, bytes);
      record(path.dirname(tree.root), [shaOf(bytes)]);
      return { imported: rel, bytes: bytes.length, held: tree.usage() };
    });
  }

  /** The text files of the last build, for the host's page checks. */
  builtFiles(c: Ctx): BuiltFile[] {
    return readBuilt(path.join(this.home(c), "files", "dist"));
  }

  /** Makes a scroll sequence from one frame set into `dir`, counted as
   * one import. `held` answers whether the set's source is a file the
   * client has. */
  putFrames(c: Ctx, dir: string, bytes: Uint8Array,
    held: (source: string) => Promise<boolean>): Promise<Reply> {
    return this.serial(c, "import", async (tree) => {
      const at = segmentsOf(dir).join("/");
      const set = await frameFiles(Buffer.from(bytes),
        this.d.frameShape ?? FRAME_SHAPE);
      if (!await held(set.source)) {
        throw new WorkspaceRefusal("refused", "the frame set's source is "
          + `not a file of this client: ${set.source}`);
      }
      const rows = set.files.map((f) => ({ path: `${at}/${f.path}`,
        data: f.data }));
      tree.writeSeed(rows);
      record(path.dirname(tree.root), rows.map((r) => shaOf(r.data)));
      return { imported: at, source: set.source, files: rows.length,
        weights: weightsOf(set.files), held: tree.usage() };
    });
  }

  /** The built folder of a preview of this task as a gzip tar. */
  packPreview(client: string, task: string, id: string): PackReply {
    const who = this.d.previews.owner(id);
    if (who === null) {
      return { ok: false, code: "not-found", message: "no such preview" };
    }
    if (who.client !== client || who.task !== task) {
      return { ok: false, code: "not-yours", message: "this preview "
        + "belongs to another task" };
    }
    return packSite(this.d.previews.siteDir(id) as string);
  }

  private serial(c: Ctx, act: Counted, work: (tree: WorkspaceTree) =>
    Promise<Record<string, unknown>>): Promise<Reply> {
    let home: string;
    try { home = this.home(c); } catch (e) { return Promise.resolve(
      refuse(0, e)); }
    const prev = this.queue.get(home) ?? Promise.resolve();
    const run = prev.then(() => this.one(home, act, work));
    this.queue.set(home, run.catch(() => undefined));
    return run;
  }

  private async one(home: string, act: Counted, work: (tree:
    WorkspaceTree) => Promise<Record<string, unknown>>): Promise<Reply> {
    let n = 0;
    try {
      n = this.count(home, act);
      const tree = new WorkspaceTree(path.join(home, "files"));
      return { ok: true, n, data: await work(tree) };
    } catch (e) {
      return refuse(n, e);
    }
  }

  /** Counts the act against the task, before it is done. */
  private count(home: string, act: MarketingWorkspaceInput["act"]): number {
    mkdirSync(home, { recursive: true });
    const f = path.join(home, "state.json");
    const used: Used = existsSync(f)
      ? { ...NONE, ...JSON.parse(readFileSync(f, "utf8")) } : { ...NONE };
    const l = this.d.limits;
    const over = (what: string, n: number, max: number) => {
      if (n >= max) {
        throw new WorkspaceRefusal("over-quota", `this task has made `
          + `${n} of ${max} ${what}`);
      }
    };
    over("workspace calls", used.calls, l.calls);
    if (act === "build") over("builds", used.builds, l.builds);
    if (act === "install") over("installs", used.installs, l.installs);
    if (act === "preview") over("previews", used.previews, l.previews);
    if (act === "import") {
      over("imports", used.imports, l.imports ?? DEFAULT_IMPORTS);
    }
    used.calls += 1;
    if (act === "import") used.imports += 1;
    if (act === "build") used.builds += 1;
    if (act === "install") used.installs += 1;
    if (act === "preview") used.previews += 1;
    writeFileSync(`${f}.tmp`, JSON.stringify(used));
    renameSync(`${f}.tmp`, f);
    return used.calls;
  }

  private async dispatch(c: Ctx, tree: WorkspaceTree,
    call: MarketingWorkspaceInput): Promise<Record<string, unknown>> {
    switch (call.act) {
      case "write":
        tree.write(call.path, call.content);
        return { written: call.path, held: tree.usage() };
      case "read": return { path: call.path, content: tree.read(call.path) };
      case "list": return { ...tree.list(call.dir), held: tree.usage() };
      case "remove":
        tree.remove(call.path);
        return { removed: call.path, held: tree.usage() };
      case "seed": return this.seeded(tree, call.from, call.to);
      case "install": return this.install(c, tree, call.packages);
      case "import": throw new WorkspaceRefusal("bad-input", "an import "
        + "goes through putBytes");
      case "build": return this.build(c, tree);
      case "preview": return this.preview(c, tree);
    }
  }

  private seeded(tree: WorkspaceTree, from: string, to?: string) {
    const got = seed(tree, this.d.packs, from, to);
    record(path.dirname(tree.root), got.copied.map((p) =>
      shaOf(readFileSync(path.join(tree.root, p)))),
    { from, to: to?.replace(/\/+$/, "") ?? "" });
    const needs = missingFor(tree.root,
      { from, to: to?.replace(/\/+$/, "") ?? "" });
    return { ...got, ...(needs.length ? { needs } : {}),
      held: tree.usage() };
  }

  private async job(c: Ctx, tree: WorkspaceTree,
    phase: "install" | "ci" | "build") {
    const r = await this.d.runner.run({ phase, dir: tree.root,
      timeoutSec: JOB_SECONDS[phase], label: `${c.client}-${c.task}` });
    return { ...r, log: tail(r.output, WORKSPACE_LIMITS.maxLogChars) };
  }

  /** From the starter's lockfile (`npm ci`) when there is one and
   * nothing is added; otherwise `npm install`, which keeps to it. */
  private async install(c: Ctx, tree: WorkspaceTree, add: Pkg[]) {
    add.forEach(checkPackage);
    const has = (f: string) => existsSync(path.join(tree.root, f));
    if (!has("package.json") && add.length === 0) {
      throw new WorkspaceRefusal("not-ready", "there is no package.json: "
        + "seed a starter or name the packages to install");
    }
    if (has("npm-shrinkwrap.json")) {
      throw new WorkspaceRefusal("refused", "npm-shrinkwrap.json is not "
        + "used: the lockfile is package-lock.json");
    }
    const lock = has("package-lock.json");
    if (lock) {
      checkLockfile(readFileSync(path.join(tree.root,
        "package-lock.json"), "utf8"));
    }
    const had = has("package.json")
      ? checkManifest(tree.read("package.json")) : {};
    const ci = lock && add.length === 0;
    const next = ci ? had : withPackages(had, add);
    if (!ci) {
      tree.write("package.json", `${JSON.stringify(next, null, 2)}\n`);
    }
    const r = await this.job(c, tree, ci ? "ci" : "install");
    return { status: r.ok ? "installed" : "failed", from: ci ? "lockfile"
        : "registry", exitCode: r.exitCode,
      timedOut: r.timedOut, log: r.log, packages: { ...next.dependencies,
        ...next.devDependencies } };
  }

  private async build(c: Ctx, tree: WorkspaceTree) {
    if (!existsSync(path.join(tree.root, "node_modules", ".bin", "vite"))) {
      throw new WorkspaceRefusal("not-ready", "vite is not installed: "
        + "install it first");
    }
    lookBeforeBuild(tree, path.dirname(tree.root));
    const r = await this.job(c, tree, "build");
    const made = existsSync(path.join(tree.root, "dist", "index.html"));
    return { status: r.ok && made ? "built" : "failed",
      exitCode: r.exitCode, timedOut: r.timedOut, log: r.log,
      ...(r.ok && !made ? { why: "the build made no dist/index.html" } : {}) };
  }

  private preview(c: Ctx, tree: WorkspaceTree) {
    const id = this.d.previews.register(c.client, c.task,
      resolveIn(tree.root, "dist"));
    return { preview: id, use: "give this id as the address of site_look, "
      + "web_capture, site_check or site_speed" };
  }
}

/** A refusal as an answer; anything unforeseen is told plainly and
 * its detail is not passed on. */
function refuse(n: number, e: unknown): Reply {
  if (e instanceof WorkspaceRefusal) {
    return { ok: false, n, code: e.code, message: e.message };
  }
  return { ok: false, n, code: "internal",
    message: "the workspace failed; try again or write what was not done" };
}
