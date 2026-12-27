// A row on the team's queue, filed from a page. It reaches the worker
// service, so it is loaded as Node loads it (never bundled).
import { fileMatter, type ServiceRecords } from
  "@payroll/marketing-worker-service";
import { serviceRecords } from "./social-view-node";

export async function fileRow(key: string, m: { client: string;
  order: string; kind: string; at: string; reasons: string[] },
records: ServiceRecords | null = serviceRecords()) {
  if (records) await fileMatter({ records } as never, key, m);
}
