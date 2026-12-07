// What the pilot may take for real, each off unless the decisions
// file (or an option) turns it on: Meta's connector for the platforms
// the file links, the public figures composed from Meta, the data
// provider and Google, and Google's maps source for the field
// library. A token is read from the environment variable the file
// names and sealed at once; it is never written to the file, the
// folder, a log or an answer.
import {
  createMetaConnector, type Http as MetaHttp,
} from "@payroll/marketing-connect-meta";
import {
  pageSpeed, placesSource, youtubeFigures, type GoogleOptions,
} from "@payroll/marketing-connect-google";
import {
  createPublicProvider, type Http as ProviderHttp,
} from "@payroll/marketing-public-provider";
import type { Source } from "@payroll/marketing-field-library";
import {
  marketingPublicRoute, type MarketingClock, type MarketingConnector,
  type MarketingMemoryHost,
  type MarketingPublicFigures, type MarketingToolOptions,
} from "@payroll/marketing/marketing";
import type { KeyFrom, Link, Sources } from "./decisions";
import { routeConnector } from "./route";

/** What an option may give besides the file: seams and a table of
 * variables, for tests; the machine's own otherwise. */
export type PilotSources = Sources & {
  link?: Link;
  env?: Record<string, string | undefined>;
  /** The day's instant for YouTube readings; the machine's if unset. */
  now?: () => string;
  http?: { meta?: MetaHttp; provider?: ProviderHttp;
    google?: GoogleOptions["http"] };
};

/** The purpose every sealed key is kept under: the one the host's
 * adapter capability covers. */
const PURPOSE = "platform-token";
const HOLDER = "operator";
const SHORT = 20;

/** The token a file names, or why it cannot be used. A value that
 * looks like a placeholder is accepted only where the file says the
 * machine's network door supplies the real one. */
export function tokenOf(k: KeyFrom, env: Record<string, string
  | undefined>): { ok: true; token: string } | { ok: false;
  message: string } {
  const v = env[k.env];
  if (v === undefined || v.trim() === "") return { ok: false,
    message: `the variable ${k.env} is not set` };
  if (k.placeholder !== true && v.trim().length < SHORT) {
    return { ok: false, message: `${k.env} holds a short value that `
      + "looks like a placeholder; if the machine's network door "
      + "supplies the real token, say so with placeholder: true" };
  }
  return { ok: true, token: v.trim() };
}

/** What the sources give the pilot. */
export type OpenedSources = {
  connector?: (demo: MarketingConnector) => MarketingConnector;
  publicFigures?: MarketingPublicFigures;
  mapsSource?: Source;
  /** The speed test of a page, for `site_speed`. */
  speed?: MarketingToolOptions["speed"];
  /** The real platforms, for linking each run. */
  real: string[];
  /** The token of a platform linked for real, from its variable. */
  tokenFor(platform: string): ReturnType<typeof tokenOf>;
};

type Held = { ok: true } & OpenedSources | { ok: false; message: string };

async function seal(host: MarketingMemoryHost, what: string, k: KeyFrom,
  env: Record<string, string | undefined>) {
  const t = tokenOf(k, env);
  if (!t.ok) return { ok: false as const,
    message: `${what}: ${t.message}` };
  const s = await host.ports.secrets.seal(HOLDER,
    { purpose: PURPOSE, value: t.token });
  return s.ok ? { ok: true as const, ref: s.ref }
    : { ok: false as const, message: `${what}: the key was not sealed` };
}

/** Opens what the file turned on; nothing else is touched. */
export async function openSources(s: PilotSources | undefined,
  host: MarketingMemoryHost, clock: MarketingClock): Promise<Held> {
  const env = s?.env ?? process.env;
  const real = Object.keys(s?.link ?? {});
  const out: OpenedSources = { real, tokenFor: (p) => {
    const k = (s?.link as Record<string, KeyFrom> | undefined)?.[p];
    return k ? tokenOf(k, env) : { ok: false,
      message: `${p} is not named under link` };
  } };
  const base = host.ports;
  const adapters: Parameters<typeof marketingPublicRoute>[0] = {};
  if (real.length > 0) {
    const meta = createMetaConnector({ store: base.store,
      secrets: base.secrets, adapter: host.capabilities.adapter, clock,
      ...(s?.http?.meta ? { http: s.http.meta } : {}) });
    out.connector = (demo) => routeConnector(demo, meta.connector,
      new Set(real));
    adapters.meta = meta.publicFigures;
  }
  if (s?.provider) {
    const k = await seal(host, "the data provider", s.provider, env);
    if (!k.ok) return k;
    adapters.provider = createPublicProvider({ clock,
      ...(s.http?.provider ? { http: s.http.provider } : {}),
      keys: { secrets: base.secrets, cap: host.capabilities.adapter,
        holder: HOLDER, slot: { name: s.provider.env, ref: k.ref } } });
  }
  if (s?.google) {
    const k = await seal(host, "Google", s.google, env);
    if (!k.ok) return k;
    const slot = { name: s.google.env, ref: k.ref };
    const g: GoogleOptions = { keys: { secrets: base.secrets,
      cap: host.capabilities.adapter, holder: HOLDER,
      slots: { places: slot, youtube: slot, pagespeed: slot } },
      headerRead: Object.fromEntries((s.google.headerRead ?? [])
        .map((x) => [x, true])),
      ...(s.http?.google ? { http: s.http.google } : {}) };
    out.mapsSource = placesSource(g);
    const now = s.now ?? (() => new Date().toISOString());
    const run = pageSpeed({ ...g, now }).run;
    out.speed = (client, ask) => run(client, ask) as never;
    adapters.google = youtubeFigures({ ...g,
      now: s.now ?? (() => new Date().toISOString()) });
  }
  if (adapters.meta || adapters.provider || adapters.google) {
    out.publicFigures = marketingPublicRoute(adapters);
  }
  return { ok: true, ...out };
}
