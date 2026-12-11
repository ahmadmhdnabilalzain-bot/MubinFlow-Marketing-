// The product's services over a built host, in one place: queue, plan,
// billing, set-up, intake, changes, switches and the orchestrator (the
// product's one composition, `marketingServices`), the figures' readers,
// sign-up, and the tools with their real parts. The application and the
// road take this; neither makes services of its own.
import {
  marketingBilling, marketingFlagger, marketingScreenFromClassifier,
  marketingScriptedClassifier, marketingServices,
  type MarketingIntakeScreen, type MarketingIntakeSorter,
} from "@payroll/marketing/marketing";
import {
  createIntakeReader, sdkSee, type See,
} from "@payroll/marketing-intake-reader";
import { modelSorter, sdkAsk } from "@payroll/marketing-runner";
import { figuresJobs } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { serviceJobs } from "./service-host";
import { signupOf, type SignupOptions } from "./signup";

export type ServicesOptions = { see?: See; claude?: string;
  sorter?: MarketingIntakeSorter; screen?: MarketingIntakeScreen;
  signup?: SignupOptions };

/** Every service of the product over the host. */
export function hostServices(h: ProdHost, o: ServicesOptions = {}) {
  const reader = createIntakeReader({ see: o.see ?? sdkSee(undefined,
    o.claude) });
  const classifier = marketingScriptedClassifier(() => undefined);
  const s = marketingServices(h.ports, { settings: h.operator.read,
    caps: h.capabilities, tools: h.queue.tools, orchestrator: {
      maxRuns: 100, leaseSeconds: 60, parallel: 6 },
    intake: { reader: reader.reader, maxBytes: reader.limits.maxBytes,
      readerTimeoutMs: (reader.limits.maxSeconds + 30) * 1000,
      sorter: o.sorter ?? modelSorter(sdkAsk(undefined, o.claude)),
      screen: o.screen ?? marketingScreenFromClassifier(classifier) } });
  let world: ReturnType<typeof signupOf> | undefined;
  // the same billing, with the service terms the operator has set; it
  // reads them at each call and refuses `no-terms` while there are none
  const terms = h.terms.get as unknown as NonNullable<
    Parameters<typeof marketingBilling>[3]>["serviceTerms"];
  const billing = marketingBilling(h.ports, h.capabilities.billing,
    h.operator.read, { serviceTerms: terms });
  return { ...s, billing, openClient: h.openClient, tools: h.queue.tools,
    flagger: marketingFlagger({ ...h.ports, classifier }),
    figures: figuresJobs({ store: h.ports.store, read: (c, i) =>
      h.ports.connector.read(c, i), now: async () =>
      h.time.iso() }),
    jobs: serviceJobs(h), newIntake: reader.newIntake,
    /** The sign-up service, made once. */
    signup: () => (world ??= signupOf(h, o.signup)) };
}
export type HostServices = ReturnType<typeof hostServices>;
