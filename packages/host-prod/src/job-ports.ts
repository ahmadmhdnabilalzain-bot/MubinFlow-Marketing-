// The one place the host joins the ports of the clock's jobs: the
// worker and the runner take the same ones. A job with a port missing
// is named in the health report.
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  diskCleanJob, insightsFromSchedule, JOBS, missingPorts, type JobPorts,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import {
  clientAnswers, operationsMail, type RunnerWiring,
} from "./runner-steps";
import { websiteOrders } from "./runner-orders";
import { tempDisk } from "./job-temp-files";
import { serviceJobs } from "./service-host";

const REPO = path.resolve(import.meta.dirname, "../../..");

/** The weekly voice check: joined only with the ElevenLabs key. */
function voicePort(env: NonNullable<RunnerWiring["env"]>):
Pick<JobPorts, "watchVoices"> {
  if (!env.ELEVENLABS_API_KEY) return {};
  const file = path.join(REPO, "tools/lib/voice-watch.mjs");
  const root = env.MF_JOBS_ROOT ?? path.join(REPO, "jobs");
  return { watchVoices: async (client, week) => {
    const m = await import(pathToFileURL(file).href) as { voiceWatch(o: {
      root: string; env: object }): NonNullable<JobPorts["watchVoices"]> };
    return m.voiceWatch({ root, env })(client, week);
  } };
}

/** The disk clean of the job folders' temporary files: a dry run unless
 * MARKETING_DISK_CLEAN is `on`. */
function cleanPort(h: ProdHost, env: NonNullable<RunnerWiring["env"]>):
Pick<JobPorts, "cleanDisk"> {
  if (!env.MF_JOBS_ROOT) return {};
  const disk = tempDisk(env.MF_JOBS_ROOT, async (client) => {
    const f = await h.ports.store.get(client, "client-file", client);
    return f.ok ? f.record.number : null;
  });
  return { cleanDisk: diskCleanJob(disk,
    { dryRun: env.MARKETING_DISK_CLEAN !== "on" }) };
}

export function jobPorts(h: ProdHost, w: RunnerWiring): JobPorts {
  const orders = { ...(w.order ? { websiteOrders: websiteOrders(h,
    w.order) } : {}), ...(w.search ? { searchOrders: { ...w.search.ports,
    rules: w.search.rules } } : {}),
  ...(w.schedule ? { scheduleOrders: w.schedule,
    insightsSync: insightsFromSchedule(w.schedule) } : {}) };
  return { ...serviceJobs(h, w.social), ...orders, ...operationsMail(h),
    ...clientAnswers(h), ...voicePort(w.env ?? {}),
    ...cleanPort(h, w.env ?? {}),
    ...w.jobs } as JobPorts;
}

/** Puts each job in the health report as joined, or not by name. */
export function reportJobs(h: ProdHost, ports: JobPorts) {
  const lacking = new Map(missingPorts(ports).map((m) => [m.job, m.ports]));
  for (const { id } of JOBS) {
    const lacks = lacking.get(id);
    h.setPart(`job:${id}`, lacks ? "not-connected" : "on", lacks
      ? `the job cannot run: no ${lacks.join(", ")} is joined` : "joined");
  }
}
