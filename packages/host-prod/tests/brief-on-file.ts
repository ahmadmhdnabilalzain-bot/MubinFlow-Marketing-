// What a real card job has before its records are filed: an order whose
// client said yes to the brief, and that approved brief on file. The job
// itself is opened under `KIT_ORDER`.
import { fileCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import { fileYes, KIT_ORDER, sayYes }
  from "../../marketing/tests/marketing/services/yes-kit";

export { KIT_ORDER };

export async function briefOnFile(store: never, client: string,
  job: string) {
  await fileCited(store, client, { jobNumber: job, envelope: {
    builtFrom: [{ artifact: "client-brief", version: 1 }] } } as never);
  await sayYes(store, client, KIT_ORDER, 1);
}

export const orderOnFile = (store: never, client: string) =>
  fileYes(store, client);
