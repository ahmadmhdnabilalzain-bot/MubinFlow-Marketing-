// The agent's site workspace, made real: the workspace service over
// the docker runner, the previews on disk and the small server that
// shows them to the tools. Off, it is nothing: the tool answers "not
// connected". The tool host reaches `host`; the server is started by
// the process that runs the tools (`start`).
import path from "node:path";
import { MARKETING_WORKSPACE_LIMITS } from "@payroll/contract";
import { readAgentFile } from "@payroll/marketing-runner";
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
  /** The packs the web developer reads; the agent file's by default. */
  packs?: PackSource;
  /** The repository root, to find `agents/web-developer/agent.md`. */
  root?: string;
  /** The runner; the docker one if unset. */
  runner?: BuildRunner;
};

/** The packs of the web developer, read-only and confined, bytes as
 * they are. */
export function webDeveloperPacks(root: string): PackSource {
  return packSource(readAgentFile(root, "web-developer").packs);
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
    packs: d.packs ?? webDeveloperPacks(d.root ?? process.cwd()) });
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
