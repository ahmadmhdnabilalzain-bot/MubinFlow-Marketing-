// The product's services over one set of ports: the one place that
// says how they are made, so that the pilot, the application and the
// production host are the same composition and not three. What differs
// is given as options (the settings reader, the tool host, the intake's
// reader); everything else is made here.
import type {
  MarketingBillingCapability, MarketingCapabilities, MarketingRunCapability,
} from "../ports";
import type { MarketingPorts } from "../ports";
import { marketingBilling } from "./billing";
import { marketingChanges } from "./changes";
import { marketingIntake, type MarketingIntakeOptions } from "./intake";
import { marketingSiteSurvey } from "./survey";
import { marketingAccountsConfirm } from "./survey-accounts";
import { marketingMeter } from "./meter";
import type { MarketingSettingsReader } from "./meter-types";
import {
  marketingOrchestrator, type MarketingOrchestratorDeps,
  type MarketingOrchestratorOptions,
} from "./orchestrator";
import type { MarketingGateConfig } from "./gate-queue";
import { marketingPlan } from "./plan";
import { marketingQueue } from "./queue";
import { marketingSetup } from "./setup";
import { marketingSwitches } from "./switches";

export type MarketingServicesOptions = {
  /** The operator's settings, read when a service needs them. */
  settings: MarketingSettingsReader;
  /** The capabilities the services hold: billing and run. */
  caps: Pick<MarketingCapabilities, "billing" | "run">;
  /** The tool host of a run; absent, every tool call is refused (a
   * process that never runs agents, as the application is). */
  tools?: MarketingOrchestratorDeps["tools"];
  /** The intake's own options (its reader at least). */
  intake: MarketingIntakeOptions;
  /** The release gate's model ports and piece finder. */
  gate?: MarketingGateConfig;
  /** The orchestrator's choices, over its defaults. */
  orchestrator?: Pick<MarketingOrchestratorOptions, "maxRuns" | "parallel"
    | "leaseSeconds">;
};

const NO_TOOLS = { forRun: () => ({ call: async () => ({ ok: false,
  code: "unavailable", message: "this process runs no agents" }) }) } as
  unknown as MarketingOrchestratorDeps["tools"];

/** The intake, which reads the client's site when the client gives it
 * (LEDGER 4bl): the pages its own map lists, the accounts it links. A
 * site that cannot be read leaves what the client gave as it is. */
function surveyed(ports: MarketingPorts,
  intake: ReturnType<typeof marketingIntake>) {
  return { ...intake, saveDetails: async (i: unknown) => {
    const r = await intake.saveDetails(i);
    const given = i as { client?: string; website?: string;
      socialLinks?: { platform: string; url: string }[] };
    if (!r.ok || typeof given.client !== "string") return r;
    if (given.socialLinks !== undefined) {
      await marketingAccountsConfirm(ports, given.client,
        given.socialLinks).catch(() => undefined);
    }
    if (given.website !== undefined) {
      await marketingSiteSurvey(ports, given.client).catch(() => undefined);
    }
    return r;
  } };
}

/** Makes every service over the ports. */
export function marketingServices(ports: MarketingPorts,
  o: MarketingServicesOptions) {
  const meter = marketingMeter(ports, o.settings);
  const billing = marketingBilling(ports, o.caps.billing as
    MarketingBillingCapability, o.settings);
  const orchestrator = (owner: string,
    more: Partial<MarketingOrchestratorOptions> = {}) =>
    marketingOrchestrator(ports, { run: o.caps.run as
      MarketingRunCapability, tools: o.tools ?? NO_TOOLS, meter }, { owner,
      maxRuns: o.orchestrator?.maxRuns ?? 100,
      leaseSeconds: o.orchestrator?.leaseSeconds ?? 60,
      parallel: o.orchestrator?.parallel ?? 6, ...more });
  return { meter, billing, orchestrator,
    plan: marketingPlan(ports, billing, o.caps.billing),
    queue: marketingQueue(ports, o.settings, o.gate),
    switches: marketingSwitches(ports), setup: marketingSetup(ports),
    intake: surveyed(ports, marketingIntake(ports, o.intake)),
    survey: (client: string) => marketingSiteSurvey(ports, client),
    changes: marketingChanges(ports) };
}

/** The services as made. */
export type MarketingServices = ReturnType<typeof marketingServices>;
