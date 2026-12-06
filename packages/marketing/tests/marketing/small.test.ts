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
  const identity = marketingMemoryIdentity(marketingIds());
  return { identity, signIn: async (who, client) => {
    const r = identity.signIn(who, client);
    return r.ok ? r.session : null;
  } };
});
auditContract(async () => marketingMemoryAudit());
filesContract(async () => {
  const clock = marketingTestClock();
  return { files: marketingMemoryFiles(clock), clock };
});
notifyContract(async () =>
  marketingMemoryNotify(marketingTestClock(), marketingIds()));
clockContract(async () => marketingTestClock());
clockContract(async () => marketingMemoryHost().ports.clock);
ratesContract(async () => marketingDemoRates());
financeContract(async () => marketingFinanceOff(), false);
peopleOffContract(async () => marketingPeopleOff());
