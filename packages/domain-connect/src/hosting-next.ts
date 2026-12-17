// The hosting step's next move (LEDGER 4mb): after the client names
// where the site is hosted, record it, then show what to do to connect
// it: the provider's own set-up guide (today "guide needed" until the
// guide is made for that provider), the token link or invite the route
// gives, and the one-link grant only where our template is onboarded.
// The marketing package cannot import this one (it sits above it), so
// the step is composed here from `marketingHostingAnswered`.
import {
  marketingHostingAnswered, marketingOk, marketingStepAgent,
  type MarketingHostingAnswer, type MarketingJobEnv,
  type MarketingStepAgent,
} from "@payroll/marketing/marketing";
import {
  connectPath, type ConnectPath, type Http, type HostingAnswer,
} from "@payroll/marketing-site-deploy";
import { marketingDiscover } from "./discover";
import {
  MARKETING_GUIDES, marketingGuideByNameServers, marketingProviderId,
  marketingSetupGuide,
} from "./guide";
import type { Guide, Lang } from "./guide-types";
import type { RenderedStep } from "./guide-render";
import type { Lookup } from "./doh";
import { marketingRoute, type Route } from "./route";

export type HostingDeps = {
  http: Http; lookup: Lookup; now: Date;
  /** The site host's records, and where a delegate invite is sent. */
  records: { ip: string; cname: string }; inviteTo: string;
  /** Where the provider sends the client back to. */
  redirectUri: string;
  /** The client's language: the guide and the problems are written in it. */
  lang: Lang;
  /** Guides built and checked for providers that had none (LEDGER
   * 4mb), from `marketingKeptGuides`. */
  kept?: readonly Guide[];
};
/** The provider's set-up guide for this client, or why there is none. */
export type SetupGuide =
  | { ready: true; id: string; lang: Lang; steps: RenderedStep[];
    screens: string[]; servedBy: MarketingStepAgent;
    /** LEDGER 4me: Arabic was asked for and has no passing record, so
     * `lang` is "en"; this is the Arabic line that says so, or none. */
    holding?: string }
  | { ready: false; text: string; servedBy: MarketingStepAgent };
export type HostingNext =
  | { kind: "buy"; path?: ConnectPath }
  | { kind: "connect"; provider: string; route: Route | null;
    guide: SetupGuide; note: string; preparedBy: MarketingStepAgent;
    /** What the host connection asks of the client, from the answer
     * (`connectPath`); absent when the answer is not at hand. */
    path?: ConnectPath };

const TTL = 3600;

/** The provider's set-up guide, filled with the job's records, in the
 * client's language. Every refusal ("guide needed for <provider>")
 * comes from `marketingSetupGuide` itself; the name servers pick the
 * provider's guide when the name alone does not. */
export function marketingGuideFor(
  provider: string, domain: string, records: { ip: string; cname: string },
  lang: Lang, nameServers: readonly string[] = [],
  kept: readonly Guide[] = [],
): SetupGuide {
  const all = [...MARKETING_GUIDES, ...kept];
  const byNs = marketingGuideByNameServers(nameServers, all);
  const r = marketingSetupGuide(
    all.some((g) => g.id === marketingProviderId(provider))
      ? provider : byNs?.provider.en ?? provider, domain,
    [{ type: "A", name: "@", value: records.ip, ttl: TTL },
      { type: "CNAME", name: "www", value: records.cname, ttl: TTL }],
    lang, { nameServers, extra: kept });
  const servedBy = marketingStepAgent("guide");
  return r.ok ? { ready: true, id: r.guide.id, lang: r.lang,
    steps: r.steps, screens: r.screens, servedBy,
    ...(r.arabicHeld?.line ? { holding: r.arabicHeld.line } : {}) }
    : { ready: false, text: r.refusal, servedBy };
}

/** What the client does next to connect `domain` at `provider`; with
 * the client's `answer`, also what the connection asks of them. */
export async function marketingConnectNext(
  domain: string, provider: string, d: HostingDeps,
  answer?: HostingAnswer,
): Promise<HostingNext> {
  const next = await connectRoute(domain, provider, d);
  return answer && next.kind === "connect"
    ? { ...next, path: connectPath(answer) } : next;
}

async function connectRoute(
  domain: string, provider: string, d: HostingDeps,
): Promise<HostingNext> {
  const guideOf = (name: string, ns: readonly string[] = []) =>
    marketingGuideFor(name, domain, d.records, d.lang, ns, d.kept);
  try {
    const discovery = await marketingDiscover(domain, d.http, d.lookup);
    const ds = discovery.domainConnect.settings;
    const route = marketingRoute({ discovery, records: d.records,
      inviteTo: d.inviteTo, link: { settings: ds ?? {},
        redirectUri: d.redirectUri, now: d.now, validForMinutes: 60 } });
    // the client's own word for the provider, unless discovery knows it
    const known = discovery.provider.id !== "other";
    const name = known ? discovery.provider.name : provider;
    return { kind: "connect", provider: name, route,
      guide: guideOf(name, discovery.nameServers), note: route.note,
      preparedBy: marketingStepAgent("connection") };
  } catch (e) {
    // never a dead end: the guide, and why the route could not be read
    return { kind: "connect", provider, route: null,
      guide: guideOf(provider), preparedBy: marketingStepAgent("connection"),
      note: `the provider could not be read: ${(e as Error).message}` };
  }
}

/** Records the hosting answer and gives the next step with it. */
export async function marketingHostingNext(
  env: MarketingJobEnv, client: string, job: string,
  by: Parameters<typeof marketingHostingAnswered>[3],
  a: MarketingHostingAnswer, d: HostingDeps,
) {
  const r = await marketingHostingAnswered(env, client, job, by, a);
  if (!r.ok) return r;
  const answer: HostingAnswer = { host: a.host, registrar: a.registrar,
    dnsHolder: a.dnsHolder };
  const next: HostingNext = a.host === "none-yet" || !a.domain
    ? { kind: "buy", path: connectPath(answer) }
    : await marketingConnectNext(a.domain, a.registrar || a.host, d,
      answer);
  return marketingOk({ steps: r.steps, next,
    receivedBy: r.receivedBy });
}
