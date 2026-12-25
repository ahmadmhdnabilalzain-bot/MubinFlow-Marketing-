// The agent's site workspace, made real: the workspace service over
// the docker runner, the previews on disk and the small server that
// shows them to the tools. Off, it is nothing: the tool answers "not
// connected". The tool host reaches `host`; the server is started by
// the process that runs the tools (`start`).
import path from "node:path";
import { MARKETING_WORKSPACE_LIMITS } from "@payroll/contract";
import {
  DockerRunner, PreviewStore, SiteWorkspace, packSource, previewServer,
  type BuildRunner, type PackSource,
} from "@payroll/marketing-site-workspace";
import type { MarketingWorkspaceHost } from "@payroll/marketing/marketing";
import type { WorkspaceConfig } from "./workspace-config";

export type WorkspacePart = {
  host: MarketingWorkspaceHost;
  /** A built preview of a task as a gzip tar, for the film stage. */
  pack: SiteWorkspace["packPreview"];
  /** Starts the preview server and the pruning of old previews. */
  start(): Promise<{ port: number; close(): Promise<void> }>;
};

export type WorkspaceDeps = {
  /** The starter sites; the repository's by default. */
  packs?: PackSource;
  /** The repository root, to find the starter sites. */
  root?: string;
  /** The runner; the docker one if unset. */
  runner?: BuildRunner;
};

/** The starter sites the `seed` act runs (LEDGER 5dt): code files only,
 * named `starters/<name>`. No advice page and no other folder of the old
 * pool can be asked for. */
export function workspaceStarters(root: string): PackSource {
  const all = packSource([{ id: "starters",
    dir: path.join(root, "skills", "web-developer", "templates") }]);
  const ok = (from: string) => /^starters\/[a-z0-9-]+$/.test(from);
  return {
    files: (from) => ok(from)
      ? all.files(from)?.filter((f) => !f.rel.endsWith(".md")) ?? null
      : null,
    read: (from, rel) => all.read(from, rel),
  };
}

/** The part, or null when it is off. */
export function workspacePart(c: WorkspaceConfig, d: WorkspaceDeps):
  WorkspacePart | null {
  if (!c.on) return null;
  const baseUrl = (c.previewBaseUrl
    ?? `http://${c.previewHost}:${c.previewPort}`).replace(/\/+$/, "");
  const previews = new PreviewStore({ root: c.previewRoot, baseUrl });
  const runner = d.runner ?? new DockerRunner({ image: c.image,
    installNetwork: c.installNetwork, registry: c.registry, cpus: c.cpus,
    memoryMb: c.memoryMb, pids: c.pids, user: c.user,
    dockerBin: c.dockerBin });
  const L = MARKETING_WORKSPACE_LIMITS;
  const service = new SiteWorkspace({ root: path.resolve(c.root), runner,
    previews, limits: { calls: L.callsPerTask, builds: L.buildsPerTask,
      installs: L.installsPerTask, previews: L.previewsPerTask,
      imports: L.importsPerTask },
    packs: d.packs ?? workspaceStarters(d.root ?? process.cwd()) });
  return {
    host: { act: (ctx, call) => service.act(ctx, call),
      putBytes: (ctx, rel, bytes) => service.putBytes(ctx, rel, bytes),
      putFrames: (ctx, dir, bytes, held) =>
        service.putFrames(ctx, dir, bytes, held),
      builtFiles: (ctx) => service.builtFiles(ctx),
      resolvePreview: (a, b, id) => service.resolvePreview(a, b, id),
      ownsUrl: (a, b, url) => service.ownsUrl(a, b, url) },
    pack: (client, task, id) => service.packPreview(client, task, id),
    async start() {
      const s = previewServer(previews, c.previewHost, c.previewPort);
      const { port } = await s.listen();
      const hour = 3_600_000;
      const t = setInterval(() => previews.prune(c.previewHours * hour),
        hour);
      t.unref();
      return { port, close: async () => { clearInterval(t);
        await s.close(); } };
    },
  };
}
