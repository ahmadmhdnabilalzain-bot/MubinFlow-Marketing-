// The tests the in-memory forms and the host on disk pass, run on the
// database forms: the contract suites are the in-memory host's own,
// unchanged.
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
import { freshHost } from "./kit";

storeContract(async () => (await freshHost()).host.ports.store);
recordsContract(async () => (await freshHost()).host.ports.store);
signupContract(async () => {
  const { host } = await freshHost();
  return { store: host.ports.store, billing: host.capabilities.billing };
});
auditContract(async () => (await freshHost()).host.ports.audit);
filesContract(async () => {
  const { host } = await freshHost();
  return { files: host.ports.files, clock: host.ports.clock };
});
jobsContract(async () => (await freshHost()).host.ports.store);
billingJobsContract(async () => (await freshHost()).host.ports.store);
