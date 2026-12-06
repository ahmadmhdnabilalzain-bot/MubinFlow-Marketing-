import {
  marketingFinanceOff, marketingMemoryAudit, marketingMemoryFiles,
  marketingMemoryHost, marketingMemoryIdentity, marketingMemoryNotify,
  marketingDemoRates, marketingPeopleOff, marketingTestClock, marketingIds,
} from "../../src/marketing";
import {
  auditContract, clockContract, filesContract, financeContract,
  identityContract, notifyContract, peopleOffContract, ratesContract,
} from "./contracts/small";

identityContract(async () => {
  const id = marketingMemoryIdentity(marketingIds());
  return { identity: id.port, signIn: async (who, client) => {
    const r = id.test.signIn(who, client);
    return r.ok ? r.session : null;
  } };
});
auditContract(async () => marketingMemoryAudit().port);
filesContract(async () => {
  const clock = marketingTestClock().port;
  return { files: marketingMemoryFiles(clock), clock };
});
notifyContract(async () =>
  marketingMemoryNotify(marketingTestClock().port, marketingIds()));
clockContract(async () => marketingTestClock().port);
clockContract(async () => marketingMemoryHost().ports.clock);
ratesContract(async () => marketingDemoRates());
financeContract(async () => marketingFinanceOff(), false);
peopleOffContract(async () => marketingPeopleOff());
