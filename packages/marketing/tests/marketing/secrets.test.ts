import {
  marketingMemoryHost, marketingMemorySecrets,
} from "../../src/marketing";
import { secretsContract } from "./contracts/secrets";
import { paymentsContract } from "./contracts/payments";

secretsContract(async () => ({ secrets: marketingMemorySecrets(),
  adapter: marketingMemoryHost().capabilities.adapter }));

paymentsContract(async () => {
  const host = marketingMemoryHost();
  const t = host.test.payments;
  return { payments: host.ports.payments, billing: host.capabilities.billing,
    script: t.script, signEvent: t.signEvent, effects: t.effects };
});
