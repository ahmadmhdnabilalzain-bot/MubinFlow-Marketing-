// The workspace of one task, and what is done in it: write, read,
// list, remove, seed, install, build, preview. Each (client, task) has
// one folder under the root; every act is counted against the task's
// limits (failed ones too); one act at a time runs in a workspace.
import {
  existsSync, mkdirSync, readFileSync, renameSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import type { MarketingWorkspaceInput } from "@payroll/contract";
import {
  checkManifest, checkPackage, withPackages, type Pkg,
} from "./allowlist";
import { folderName, WorkspaceRefusal, type RefusalCode } from "./confine";
import { JOB_SECONDS, WORKSPACE_LIMITS, type TaskLimits } from "./limits";
import type { PreviewStore } from "./previews";
import { tail, type BuildRunner } from "./runner";
import { seed, type PackSource } from "./seed";
import { WorkspaceTree } from "./tree";

export type Ctx = { client: string; task: string };
export type Reply =
  | { ok: true; n: number; data: Record<string, unknown> }
  | { ok: false; n: number; code: RefusalCode; message: string };

export type ServiceDeps = { root: string; runner: BuildRunner;
  previews: PreviewStore; packs: PackSource; limits: TaskLimits };

type Used = { calls: number; builds: number; installs: number;
  previews: number };
const NONE: Used = { calls: 0, builds: 0, installs: 0, previews: 0 };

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
    const id = /^https?:\/\/[^/]+\/(pv_[0-9a-f]{24})\//.exec(url)?.[1];
    const base = id ? this.resolvePreview(client, task, id) : null;
    return base !== null && url.startsWith(base.baseUrl);
  }

  /** One act, after the previous act on the same workspace is done. */
  async act(c: Ctx, call: MarketingWorkspaceInput): Promise<Reply> {
    let home: string;
    try { home = this.home(c); } catch (e) { return refuse(0, e); }
    const key = home;
    const prev = this.queue.get(key) ?? Promise.resolve();
    const run = prev.then(() => this.one(c, home, call));
    this.queue.set(key, run.catch(() => undefined));
    return run;
  }

  private async one(c: Ctx, home: string, call: MarketingWorkspaceInput):
    Promise<Reply> {
    let n = 0;
    try {
      n = this.count(home, call.act);
      const tree = new WorkspaceTree(path.join(home, "files"));
      const data = await this.dispatch(c, tree, call);
      return { ok: true, n, data };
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
    used.calls += 1;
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
      case "seed": return { ...seed(tree, this.d.packs, call.from,
        call.to), held: tree.usage() };
      case "install": return this.install(c, tree, call.packages);
      case "build": return this.build(c, tree);
      case "preview": return this.preview(c, tree);
    }
  }

  private async job(c: Ctx, tree: WorkspaceTree, phase: "install" | "build") {
    const r = await this.d.runner.run({ phase, dir: tree.root,
      timeoutSec: JOB_SECONDS[phase], label: `${c.client}-${c.task}` });
    return { ...r, log: tail(r.output, WORKSPACE_LIMITS.maxLogChars) };
  }

  private async install(c: Ctx, tree: WorkspaceTree, add: Pkg[]) {
    add.forEach(checkPackage);
    if (!existsSync(path.join(tree.root, "package.json")) && add.length === 0) {
      throw new WorkspaceRefusal("not-ready", "there is no package.json: "
        + "seed a starter or name the packages to install");
    }
    const had = existsSync(path.join(tree.root, "package.json"))
      ? checkManifest(tree.read("package.json")) : {};
    const next = withPackages(had, add);
    tree.write("package.json", `${JSON.stringify(next, null, 2)}\n`);
    const r = await this.job(c, tree, "install");
    return { status: r.ok ? "installed" : "failed", exitCode: r.exitCode,
      timedOut: r.timedOut, log: r.log, packages: { ...next.dependencies,
        ...next.devDependencies } };
  }

  private async build(c: Ctx, tree: WorkspaceTree) {
    if (!existsSync(path.join(tree.root, "node_modules", ".bin", "vite"))) {
      throw new WorkspaceRefusal("not-ready", "vite is not installed: "
        + "install it first");
    }
    const r = await this.job(c, tree, "build");
    const made = existsSync(path.join(tree.root, "dist", "index.html"));
    return { status: r.ok && made ? "built" : "failed",
      exitCode: r.exitCode, timedOut: r.timedOut, log: r.log,
      ...(r.ok && !made ? { why: "the build made no dist/index.html" } : {}) };
  }

  private preview(c: Ctx, tree: WorkspaceTree) {
    const id = this.d.previews.register(c.client, c.task,
      path.join(tree.root, "dist"));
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
