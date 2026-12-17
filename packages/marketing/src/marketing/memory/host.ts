// One call for a whole host: every port wired together over an
// in-memory store, a clock set by hand, and the capabilities kept
// apart for the services that will be given them.
import type { MarketingCapabilities, MarketingPorts } from "../ports";
import { marketingMintCapabilities } from "../ports/capability";
import { marketingMemoryAudit, type MarketingAuditHands } from "./audit";
import { marketingTestClock, type MarketingClockHands } from "./clock";
import {
  marketingDemoConnector, type MarketingConnectorHands,
} from "./connector";
import { marketingMemoryFiles } from "./files";
import {
  marketingMemoryIdentity, type MarketingSignHands,
} from "./identity";
import { marketingIds } from "./ids";
import { marketingMemoryNotify } from "./notify";
import {
  marketingFinanceOff, marketingMediaOff, marketingPeopleOff,
  marketingSiteOff, marketingViewerOff,
} from "./off";
import { marketingPublicOff } from "./public";
import {
  marketingDemoPayments, type MarketingPaymentHands,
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
  /** Longest a store transaction may run, in milliseconds. */
  transactionMs?: number;
  /** Oldest call-back the connector takes, in seconds. */
  callbackMaxAgeSeconds?: number;
};

/** The hands a test has on the forms; no service is given these. */
export type MarketingHostHands = {
  clock: MarketingClockHands; audit: MarketingAuditHands;
  identity: MarketingSignHands; payments: MarketingPaymentHands;
  connector: MarketingConnectorHands;
};

/** A whole in-memory host. */
export type MarketingMemoryHost = {
  /** Exactly the methods of each port, and nothing else. */
  ports: MarketingPorts;
  /** The test hands: tamper, scripts, clock, sign-in. */
  test: MarketingHostHands;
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
  const store = marketingMemoryStore({ clock: clock.port,
    ...(options.transactionMs === undefined ? {}
      : { transactionMs: options.transactionMs }) });
  const secrets = marketingMemorySecrets();
  const minted = marketingMintCapabilities({}, ["platform-token",
    "payment-provider", "site-host"]);
  if (!minted.ok) throw new Error("host: capabilities were minted");
  const { capabilities } = minted;
  const scriptFor = options.scriptFor
    ?? ((): MarketingScript | undefined => undefined);
  const audit = marketingMemoryAudit();
  const identity = marketingMemoryIdentity(ids);
  const payments = marketingDemoPayments(clock.port);
  const connector = marketingDemoConnector({ store, secrets,
    clock: clock.port, ids, adapter: capabilities.adapter,
    ...(options.callbackMaxAgeSeconds === undefined ? {}
      : { callbackMaxAgeSeconds: options.callbackMaxAgeSeconds }) });
  const ports: MarketingPorts = {
    store, secrets, clock: clock.port, rates: marketingDemoRates(),
    identity: identity.port, audit: audit.port,
    files: marketingMemoryFiles(clock.port),
    notify: marketingMemoryNotify(clock.port, ids),
    payments: payments.port,
    finance: marketingFinanceOff(), people: marketingPeopleOff(),
    runner: marketingScriptedRunner({ clock: clock.port, ids, scriptFor }),
    connector: connector.port,
    media: marketingMediaOff(), viewer: marketingViewerOff(),
    publicFigures: marketingPublicOff(),
    site: marketingSiteOff(),
  };
  return { ports, capabilities, ids, test: { clock: clock.test,
    audit: audit.test, identity: identity.test, payments: payments.test,
    connector: connector.test } };
}
