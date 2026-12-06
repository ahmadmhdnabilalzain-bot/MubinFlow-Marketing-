// One call for a whole host: every port wired together over an
// in-memory store, a clock set by hand, and the capabilities kept
// apart for the services that will be given them.
import {
  marketingMintCapabilities, type MarketingCapabilities,
  type MarketingPorts, type MarketingToolHost,
} from "../ports";
import { marketingMemoryAudit, type MarketingMemoryAudit } from "./audit";
import { marketingTestClock, type MarketingTestClock } from "./clock";
import {
  marketingDemoConnector, type MarketingDemoConnector,
} from "./connector";
import { marketingMemoryFiles } from "./files";
import {
  marketingMemoryIdentity, type MarketingMemoryIdentity,
} from "./identity";
import { marketingIds } from "./ids";
import { marketingMemoryNotify } from "./notify";
import {
  marketingFinanceOff, marketingMediaOff, marketingPeopleOff,
  marketingViewerOff,
} from "./off";
import {
  marketingDemoPayments, type MarketingDemoPayments,
} from "./payments";
import { marketingDemoRates } from "./rates";
import {
  marketingScriptedRunner, type MarketingScript,
} from "./runner";
import { marketingMemorySecrets } from "./secrets";
import { marketingMemoryStore } from "./store";

/** What a test may choose. */
export type MarketingHostOptions = {
  /** The instant the clock starts at. */
  start?: string;
  /** What each task's agent does; none means `no-script`. */
  scriptFor?: Parameters<typeof marketingScriptedRunner>[0]["scriptFor"];
};

/** The ports the host wires, in the forms a test can drive. */
export type MarketingMemoryPorts = MarketingPorts & {
  identity: MarketingMemoryIdentity; audit: MarketingMemoryAudit;
  clock: MarketingTestClock; payments: MarketingDemoPayments;
  connector: MarketingDemoConnector;
};

/** A whole in-memory host. */
export type MarketingMemoryHost = {
  ports: MarketingMemoryPorts;
  /** Kept apart: hand each only to the service named. */
  capabilities: MarketingCapabilities;
  /** The next id, the same in every run. */
  ids: () => string;
};

/** Stands up every port in memory. */
export function marketingMemoryHost(
  options: MarketingHostOptions = {},
): MarketingMemoryHost {
  const ids = marketingIds();
  const clock = marketingTestClock(options.start);
  const store = marketingMemoryStore();
  const secrets = marketingMemorySecrets();
  const capabilities = marketingMintCapabilities(["platform-token"]);
  const scriptFor = options.scriptFor
    ?? ((): MarketingScript | undefined => undefined);
  const ports: MarketingMemoryPorts = {
    store, secrets, clock, rates: marketingDemoRates(),
    identity: marketingMemoryIdentity(ids),
    audit: marketingMemoryAudit(),
    files: marketingMemoryFiles(clock),
    notify: marketingMemoryNotify(clock, ids),
    payments: marketingDemoPayments(clock),
    finance: marketingFinanceOff(), people: marketingPeopleOff(),
    runner: marketingScriptedRunner({ clock, ids, scriptFor }),
    connector: marketingDemoConnector({ store, secrets, clock, ids,
      adapter: capabilities.adapter }),
    media: marketingMediaOff(), viewer: marketingViewerOff(),
  };
  return { ports, capabilities, ids };
}

export type { MarketingToolHost };
