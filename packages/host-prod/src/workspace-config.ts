// The configuration of the agent's site workspace: data, nothing else.
// It names where the workspaces and previews live, where the preview
// server listens and how the build container is held in. No secret is
// in it, and none is ever given to the container.
import { z } from "zod";

/** `on: false` is off; the tool then answers "not connected". */
export const WorkspaceConfigSchema = z.strictObject({
  on: z.boolean().default(false),
  /** Where the workspace folders are: `<root>/<client>/<task>/`. */
  root: z.string().min(1).default("/var/lib/mubinflow/workspaces"),
  /** Where the built previews are kept, one folder for each id. */
  previewRoot: z.string().min(1).default("/var/lib/mubinflow/previews"),
  /** The preview server's address; internal, for the tools only. */
  previewHost: z.string().min(1).default("127.0.0.1"),
  previewPort: z.number().int().min(1).max(65535).default(8788),
  /** The address the tools reach it at, if not `http://host:port`. */
  previewBaseUrl: z.httpUrl().optional(),
  /** Hours a preview is kept. */
  previewHours: z.number().int().min(1).max(720).default(48),
  /** The build container. */
  image: z.string().min(1).default("node:22-slim"),
  /** A docker network whose only way out is the npm registry. */
  installNetwork: z.string().min(1).default("site-workspace-npm"),
  registry: z.httpUrl().default("https://registry.npmjs.org/"),
  cpus: z.number().min(0.5).max(8).default(2),
  memoryMb: z.number().int().min(256).max(16384).default(2048),
  pids: z.number().int().min(64).max(4096).default(512),
  /** `uid:gid` of the build; never root. */
  user: z.string().regex(/^[1-9]\d*:\d+$/).default("1000:1000"),
  dockerBin: z.string().min(1).default("docker"),
});
export type WorkspaceConfig = z.infer<typeof WorkspaceConfigSchema>;

/** Checks a configuration; refuses one that is not whole. */
export function parseWorkspaceConfig(raw: unknown): WorkspaceConfig {
  return WorkspaceConfigSchema.parse(raw ?? {});
}
