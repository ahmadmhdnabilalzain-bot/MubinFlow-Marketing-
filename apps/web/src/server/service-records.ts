// The service's records: the host's database on the production host, else
// files when a folder is named. A file of its own, so that a download
// reads them without the chat's seats coming with it.
import { kit } from "./host";
import { loadServer } from "./load";

const slot = globalThis as unknown as { __mubinRecords?:
  import("@payroll/marketing-worker-service").ServiceRecords };

export async function records() {
  const held = (await kit()).records;
  if (held) return held;
  const w = await loadServer<typeof import("./search-start")>(
    "search-start.ts");
  return (slot.__mubinRecords ??= w.serviceRecords(
    process.env.MARKETING_SERVICE_FOLDER));
}
