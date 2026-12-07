// The product's services over a host's ports: the product's one
// composition (`marketingServices`), so the application, the pilot and
// the production host are the same services whatever keeps the records.
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFixture, marketingServices, type MarketingCapabilities,
  type MarketingPorts,
} from "@payroll/marketing/marketing";
import type { Services } from "./kit";
import { reader } from "./reader";

/** The operator's settings are the product's sample until a host
 * keeps them (the production host reads them from its Store). */
export function buildServices(ports: MarketingPorts,
  caps: Pick<MarketingCapabilities, "billing" | "run">,
  settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"))): Services {
  const s = marketingServices(ports, { settings: async () => settings,
    caps, intake: { reader } });
  return { queue: s.queue, switches: s.switches, setup: s.setup,
    intake: s.intake, changes: s.changes };
}
