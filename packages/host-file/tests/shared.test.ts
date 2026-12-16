// The tests the in-memory forms pass, run on the file forms: the
// contract suites are the in-memory host's own, unchanged.
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll } from "vitest";
import { storeContract } from "../../marketing/tests/marketing/contracts/store";
import {
  recordsContract,
} from "../../marketing/tests/marketing/contracts/records";
import {
  auditContract, filesContract,
} from "../../marketing/tests/marketing/contracts/small";
import {
  signupContract,
} from "../../marketing/tests/marketing/contracts/signup";
import { jobsContract } from "../../marketing/tests/marketing/contracts/jobs";
import {
  billingJobsContract,
} from "../../marketing/tests/marketing/contracts/billing-jobs";
import { openFileHost } from "../src";

const opened: { close(): Promise<void>; dir: string }[] = [];
afterAll(async () => {
  for (const h of opened) {
    await h.close();
    await rm(h.dir, { recursive: true, force: true });
  }
});

async function fresh() {
  const dir = await mkdtemp(join(tmpdir(), "mf-host-"));
  const r = await openFileHost(dir);
  if (!r.ok) throw new Error(r.message);
  opened.push({ close: r.host.close, dir });
  return r.host;
}

storeContract(async () => (await fresh()).ports.store);
recordsContract(async () => (await fresh()).ports.store);
signupContract(async () => {
  const h = await fresh();
  return { store: h.ports.store, billing: h.capabilities.billing };
});
auditContract(async () => (await fresh()).ports.audit);
filesContract(async () => {
  const host = await fresh();
  return { files: host.ports.files, clock: host.ports.clock };
});
jobsContract(async () => (await fresh()).ports.store);
billingJobsContract(async () => (await fresh()).ports.store);
