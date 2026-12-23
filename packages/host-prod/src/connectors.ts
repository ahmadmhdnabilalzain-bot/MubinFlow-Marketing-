// The platform connectors, each built only when it is switched
// on and its application's secrets are stored. Each is given the one
// store-backed ledger (an atomic claim) and the delivery profiles'
// checker. A connector that is off, or has no secret, is simply not
// made: the registry answers for it, and the report says why.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingConnector,
  MarketingFiles, MarketingPublicFigures, MarketingSecrets,
  MarketingStore,
} from "@payroll/marketing/marketing";
import { createGbpConnector } from "@payroll/marketing-connect-gbp";
import { createLinkedInConnector } from "@payroll/marketing-connect-linkedin";
import { createMetaConnector } from "@payroll/marketing-connect-meta";
import { createSnapchatConnector } from "@payroll/marketing-connect-snapchat";
import { createTikTokConnector } from "@payroll/marketing-connect-tiktok";
import { createXConnector } from "@payroll/marketing-connect-x";
import { createYoutubeConnector } from "@payroll/marketing-connect-youtube";
import { makeGoogleAds, makeThreads } from "./threads-made";
import {
  returnAddress, type ConnectorId, type HostConfig,
} from "./config";
import { signInWithRows, type LimitOf } from "./capabilities";
import type { PlatformLedger } from "./ledger";
import { OWNER } from "./registry";
import type { PartBook } from "./parts";
import type { Vault } from "./vault";

/** What every connector is given by the host. */
export type ConnectorDeps = {
  config: HostConfig; parts: PartBook; vault: Vault; holder: string;
  store: MarketingStore; secrets: MarketingSecrets; clock: MarketingClock;
  files: MarketingFiles; ledger: () => PlatformLedger;
  /** The operator's account limit where a platform states none. */
  limitOf: LimitOf;
  /** Covers `platform-token`; `app` covers `platform-app` alone. */
  adapter: MarketingAdapterCapability; app: MarketingAdapterCapability;
  check: (i: any) => Promise<any>;
  /** A seam for each connector's HTTP; the real one if absent. */
  http?: Partial<Record<ConnectorId, any>>;
  sleep?: (ms: number) => Promise<void>;
};

export type Built = {
  on: Partial<Record<ConnectorId, MarketingConnector>>;
  /** Meta's public figures, when Meta is on. */
  publicFigures?: MarketingPublicFigures;
  /** The server's half of each sign-in, for the application. */
  signIn: Partial<Record<ConnectorId, unknown>>;
};

type Made = { connector: MarketingConnector; signIn: unknown;
  publicFigures?: MarketingPublicFigures };

/** The options all seven share, then each one's own application. */
function base(d: ConnectorDeps, id: ConnectorId) {
  return { store: d.store, secrets: d.secrets, adapter: d.adapter,
    clock: d.clock, files: d.files, check: d.check,
    ledger: d.ledger(), ...(d.http?.[id] ? { http: d.http[id] } : {}),
    ...(d.sleep ? { sleep: d.sleep } : {}) };
}

const MAKERS: Record<ConnectorId, (o: any) => Made> = {
  meta: (o) => createMetaConnector(o), tiktok: (o) =>
    createTikTokConnector(o), youtube: (o) => createYoutubeConnector(o),
  gbp: (o) => createGbpConnector(o), linkedin: (o) =>
    createLinkedInConnector(o), snapchat: (o) =>
    createSnapchatConnector(o), x: (o) => createXConnector(o),
  threads: makeThreads, "google-ads": makeGoogleAds,
};

/** Why a connector that is switched on cannot be made, or null. */
function lacking(d: ConnectorDeps, id: ConnectorId): string | null {
  const a = d.config.connectors[id]?.app;
  if (!a) return "the configuration names no application secrets";
  const gone = [a.idSecret, a.secretSecret].filter((n) => !d.vault.has(n));
  return gone.length ? `the secret "${gone.join('", "')}" is not stored`
    : null;
}

/** TikTok advertising returns to a page of its own. */
const adsBack = (id: ConnectorId, back: string) => id === "tiktok"
  ? [back.replace(/tiktok\/return$/, "tiktok-ads-account/return")] : [];

/** TikTok's advertising application, when both secrets are stored. */
function adsApp(d: ConnectorDeps, id: ConnectorId) {
  const a = id === "tiktok" ? d.config.connectors[id]?.adsApp : undefined;
  const idRef = a && d.vault.ref(a.idSecret);
  const secretRef = a && d.vault.ref(a.secretSecret);
  return idRef && secretRef ? { businessApp: { holder: d.holder,
    adapter: d.app, idRef, secretRef } } : {};
}

export function buildConnectors(d: ConnectorDeps): Built {
  const out: Built = { on: {}, signIn: {} };
  for (const id of Object.keys(MAKERS) as ConnectorId[]) {
    const cfg = d.config.connectors[id];
    const part = `connector:${id}`;
    if (!cfg?.on) { d.parts.off(part); continue; }
    const why = lacking(d, id);
    if (why) { d.parts.notConnected(part, why); continue; }
    const a = cfg.app!;
    const app = { holder: d.holder, adapter: d.app,
      ...(id === "tiktok"
        ? { keyRef: d.vault.ref(a.idSecret)! }
        : { idRef: d.vault.ref(a.idSecret)! }),
      secretRef: d.vault.ref(a.secretSecret)! };
    const back = returnAddress(d.config, id);
    const ads = adsApp(d, id);
    const m = MAKERS[id]({ ...base(d, id), app,
      // The one return address a sign-in may use, where it is checked.
      ...(back ? { redirectUris: [back, ...adsBack(id, back)] } : {}), ...ads,
      ...(cfg.checkFiles ? {} : { check: undefined }) });
    out.on[id] = m.connector;
    out.signIn[id] = signInWithRows(m.signIn, m.connector, d.store,
      Object.keys(OWNER).filter((p) => OWNER[p] === id), d.limitOf);
    if (m.publicFigures) out.publicFigures = m.publicFigures;
    d.parts.on(part);
  }
  return out;
}
