// The Threads and Google Ads connectors as the host builds them: the
// connector and the sign-in that stands beside it, as the other
// platforms' packages give them.
import { createThreadsConnector, fetchHttp }
  from "@payroll/marketing-connect-threads";
import { googleAdsConnector } from "./google-ads-connector";
import { googleAdsSignIn } from "./google-ads-oauth";
import { threadsSignIn } from "./threads-signin";
import type { GadsDeps } from "./google-ads-reader";

export function makeThreads(o: any) {
  const http = o.http ?? fetchHttp;
  const { connector } = createThreadsConnector({ ...o, http });
  return { connector, signIn: threadsSignIn({ secrets: o.secrets,
    clock: o.clock, app: o.app, redirectUris: o.redirectUris ?? [], connector,
    http }) };
}

export function makeGoogleAds(o: any) {
  const deps: GadsDeps = { store: o.store, secrets: o.secrets,
    adapter: o.adapter, clock: o.clock, app: o.app,
    ...(o.http ? { http: o.http } : {}) };
  const { connector } = googleAdsConnector(deps);
  // the same object, so a hook set on it reaches the connector
  const signIn = googleAdsSignIn(Object.assign(deps, {
    redirectUris: o.redirectUris ?? [], connector }));
  return { connector, signIn: Object.assign(signIn, { deps }) };
}
