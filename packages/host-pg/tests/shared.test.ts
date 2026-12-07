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
import { freshHost } from "./kit";

storeContract(async () => (await freshHost()).host.ports.store);
recordsContract(async () => (await freshHost()).host.ports.store);
auditContract(async () => (await freshHost()).host.ports.audit);
filesContract(async () => {
  const { host } = await freshHost();
  return { files: host.ports.files, clock: host.ports.clock };
});
