// The launch steps' doors on the production host (W-GO-LIVE): the sealed
// host access (`site-host`) and our team's notice. The staging account
// and the owner's sending switch are settings read by the step itself.
import { marketingTalkHold } from "@payroll/marketing/marketing";
import { hostBackups, type HostRef, type SiteFile }
  from "@payroll/marketing-site-deploy";
import type { ProdHost } from "./build";
import { receiveSite } from "./form-receiver";
import { hostBackupStore } from "./sealed-backups";
import { pgRecords } from "./kv";
import { clearMatter, fileMatter } from "@payroll/marketing-worker-service";

const stuckKey = (client: string, job: string) =>
  `${client}/${job}/launch`;

export const siteLaunchDoors = (h: ProdHost,
  env: Record<string, string | undefined>) => ({ "site-launch": {
  env, options: h.site.deploy,
  hostBackups: (host: HostRef) => hostBackups(h.ports.store, host),
  talkShut: (client: string, order: string) =>
    marketingTalkHold(h.ports.store, client, undefined, order),
  receive: (i: { client: string; job: string; orderDir: string;
    files: SiteFile[]; inbox?: string | null }) =>
    receiveSite(h, { ...i, email: async () => {
    if (i.inbox !== undefined) return i.inbox;
    const a = await h.ports.store.get(i.client, "signup-account",
      i.client);
    return a.ok ? a.record.email : null;
  } }, env),
  backups: (job: string) => hostBackupStore(h, env,
    h.config.database.secretsKeyEnv)?.for(job),
  matter: (client: string, job: string, why: string, grave?: boolean) =>
    fileMatter({ records: pgRecords(h.db, h.time.iso) } as never,
      stuckKey(client, job), { seat: "operations-manager",
        client, order: job, kind: "launch-stuck",
        at: h.time.iso(), reasons: [why], ...(grave ? { grave } : {}) }),
  matterDone: (client: string, job: string) =>
    clearMatter({ records: pgRecords(h.db, h.time.iso) } as never,
      stuckKey(client, job)),
  async tell(client: string, job: string, message: string) {
    console.warn(`${job}: ${message}`);
    await h.ports.notify.put(client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["site-launch", job] });
  },
} });
