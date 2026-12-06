import {
  marketingMemoryHost, marketingMemorySecrets,
} from "../../src/marketing";
import { secretsContract } from "./contracts/secrets";
import { paymentsContract } from "./contracts/payments";

secretsContract(async () => ({ secrets: marketingMemorySecrets(),
  adapter: marketingMemoryHost().capabilities.adapter }));

paymentsContract(async () => {
  const host = marketingMemoryHost();
  const p = host.ports.payments;
  return { payments: p, billing: host.capabilities.billing,
    script: p.script, signEvent: p.signEvent, effects: p.effects };
});
