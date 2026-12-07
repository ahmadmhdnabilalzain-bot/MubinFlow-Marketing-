// The product's services over a host's ports. Every host adapter calls
// this one function, so the services are the same whatever keeps the
// records. Part W2 adds the intake and the plan here.
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingChanges, marketingFixture, marketingIntake, marketingQueue,
  marketingSetup, marketingSwitches, type MarketingPorts,
} from "@payroll/marketing/marketing";
import type { Services } from "./kit";
import { reader } from "./reader";

/** The operator's settings are the product's sample until a host
 * keeps them. */
export function buildServices(ports: MarketingPorts): Services {
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  return { queue: marketingQueue(ports, async () => settings),
    switches: marketingSwitches(ports), setup: marketingSetup(ports),
    intake: marketingIntake(ports, { reader }),
    changes: marketingChanges(ports) };
}
