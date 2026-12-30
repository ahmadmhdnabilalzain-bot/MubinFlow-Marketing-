// What the tests of the client's side need of the job: the records, the
// ports over them, and one tick of the job at an instant. Test use only.
import {
  confirmSocialBrief, fileRecords, JOBS, markSocialPaid, openSocialOrder,
  recordsPorts, SERVICE_DEFAULTS, socialOrderJobs, type ServiceRecords,
  type SocialOrderPorts,
} from "@payroll/marketing-worker-service";

export { confirmSocialBrief, fileRecords, markSocialPaid, openSocialOrder,
  recordsPorts };

/** One tick of the social order job for a client at `at`. */
export function socialTick(records: ServiceRecords,
  ports: SocialOrderPorts, client: string) {
  const row = JOBS.find((j) => j.id === "social-order")!;
  const env = { records, settings: SERVICE_DEFAULTS, owner: "test",
    ports: { socialOrders: ports }, host: { run: {}, ports: {
      notify: { put: async () => ({ ok: true }) },
<<<<<<< HEAD
      store: { list: async () => ({ ok: true, records: [] }),
        get: async () => ({ ok: false }),
||||||| merged common ancestors
      store: { get: async () => ({ ok: false }),
=======
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
>>>>>>> origin/claude/w-fourth-join
        acquireRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } };
  return (at: string) => socialOrderJobs(env as never, row, client, at,
    "Asia/Dubai");
}
