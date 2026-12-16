import {
  marketingMemoryHost, marketingMemoryStore,
} from "../../src/marketing";
import { storeContract } from "./contracts/store";
import { signupContract } from "./contracts/signup";

storeContract(async () => marketingMemoryStore());
signupContract(async () => {
  const h = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  return { store: h.ports.store, billing: h.capabilities.billing };
});
import { jobsContract } from "./contracts/jobs";
import { billingJobsContract } from "./contracts/billing-jobs";
jobsContract(async () => marketingMemoryStore());
billingJobsContract(async () => marketingMemoryStore());
