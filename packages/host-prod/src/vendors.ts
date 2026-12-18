// The vendors behind their ports: public figures (Meta's own, the data
// provider, Google), the media that makes (the studio's render and
// every generating provider that is on), the metered model interface,
// the payment provider, and the email and WhatsApp connectors. Each is
// made only when it is switched on and its secret is stored; each says
// what it is in the report.
import {
  marketingPublicOff, marketingPublicRoute, type MarketingAdapterCapability,
  type MarketingClock, type MarketingMedia, type MarketingPorts,
  type MarketingPublicFigures,
} from "@payroll/marketing/marketing";
import {
  pageSpeed, placesSource, youtubeFigures,
} from "@payroll/marketing-connect-google";
import { createEmailConnector } from "@payroll/marketing-connect-email";
import { createWhatsAppConnector }
  from "@payroll/marketing-connect-whatsapp";
import {
  createGeneratingMedia, priceOf, RUNPOD_STUDIO_PRICES, type FirstShotGate,
  type ProviderId,
} from "@payroll/marketing-media-gen";
import { motionNoteCheck, type NoteSourceOptions } from "./note-source";
import {
  createStudioMedia, runpodShotEngine,
} from "@payroll/marketing-media-studio";
import type { Source } from "@payroll/marketing-field-library";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { choosePay } from "@payroll/marketing-pay-stripe";
import { chooseTelr } from "@payroll/marketing-pay-telr";
import { createPublicProvider } from "@payroll/marketing-public-provider";
import { priceTable, type MeteredConfig } from "@payroll/marketing-queue";
import { scriptedPay, type PayPort } from "@payroll/marketing-signup";
import type { HostConfig } from "./config";
import { ledgerService } from "./ledger";
import type { HostClock } from "./clock";
import {
  hostFirstShot, lockBook, type HostShotExtras, type LockBook,
} from "./first-shot";
import { pgKeyValue } from "./kv";
import type { PriceRow } from "./operator";
import type { PartBook } from "./parts";
import type { Vault } from "./vault";

export type Vendors = {
  publicFigures: MarketingPublicFigures; media: MarketingMedia;
  /** The one gate before every paid call (LEDGER 4eb): the tools admit
   * through it and the media adapters take a ticket from it. */
  firstShot: FirstShotGate;
  /** Google's maps source for the field library, when Google is on. */
  readonly mapsSource: Source | undefined;
  /** The page speed test (`site_speed`), when Google is on. */
  readonly speed: ((client: string, ask: { address: string;
    view: "mobile" | "desktop" }) => Promise<any>) | undefined;
  metered: MeteredConfig;
  email?: ReturnType<typeof createEmailConnector>;
  whatsapp?: ReturnType<typeof createWhatsAppConnector>;
  /** The asset locks of each client, read by the gate (4db). */
  locks: LockBook;
  /** The payment provider: Telr or Stripe when its secrets open. */
  pay(scripted?: PayPort): Promise<{ port: PayPort;
    name: "telr" | "stripe" | "scripted" }>;
};

export type VendorDeps = {
  config: HostConfig; parts: PartBook; vault: Vault; ports: MarketingPorts;
  cap: { adapter: MarketingAdapterCapability }; clock: MarketingClock;
  db: SqlRunner; http?: Record<string, any>; time: HostClock;
  meta?: MarketingPublicFigures | undefined;
  /** Rows of the cost table the operator has set. */
  prices?: Record<string, PriceRow>;
  /** The reference notes a film or picture prompt is held against
   * (LEDGER 4pk); org/motion-notes is read if unset (note-source.ts). */
  noteCheck?: (client: string) =>
    Promise<import("@payroll/marketing-media-gen").NoteCheck | undefined>;
  /** The sha256 of the notes of an order's own films: exempt. */
  ownNotes?: NoteSourceOptions["own"];
  /** For a test only: the gate state and brief of the first-shot gate. */
  shotDeps?: HostShotExtras["deps"];
};

const slot = (v: Vault, name: string | undefined) =>
  ({ name: name ?? "(not named)", ...(v.ref(name) ? { ref: v.ref(name)! }
    : {}) });

/** Says on or not-connected for a vendor that has a key. */
function gate(d: VendorDeps, id: string, on: boolean,
  secret: string | undefined): boolean {
  if (!on) { d.parts.off(id); return false; }
  if (!d.vault.has(secret)) {
    d.parts.notConnected(id, `the secret "${secret ?? "(not named)"}" `
      + "is not stored");
    return false;
  }
  d.parts.on(id);
  return true;
}

function figures(d: VendorDeps, out: { maps?: Source; speed?: unknown }):
MarketingPublicFigures {
  const v = d.config.vendors, a: Parameters<
    typeof marketingPublicRoute>[0] = {};
  const keys = (name: string | undefined) => ({ secrets: d.ports.secrets,
    cap: d.cap.adapter, holder: d.config.holder });
  if (d.meta) a.meta = d.meta;
  if (gate(d, "vendor:public-provider", v.publicProvider.on,
    v.publicProvider.keySecret)) {
    a.provider = createPublicProvider({ clock: d.clock,
      ...(d.http?.provider ? { http: d.http.provider } : {}),
      keys: { ...keys(v.publicProvider.keySecret), slot:
        slot(d.vault, v.publicProvider.keySecret) } as never });
  }
  if (gate(d, "vendor:google", v.google.on, v.google.keySecret)) {
    const s = slot(d.vault, v.google.keySecret);
    const g = { keys: { ...keys(v.google.keySecret),
      slots: { places: s, youtube: s, pagespeed: s } },
    ...(d.http?.google ? { http: d.http.google } : {}) };
    a.google = youtubeFigures({ ...g, now: d.time.iso });
    out.maps = placesSource(g);
    out.speed = pageSpeed({ ...g, now: d.time.iso })
      .run;
  }
  return a.meta || a.provider || a.google ? marketingPublicRoute(a)
    : marketingPublicOff();
}

function media(d: VendorDeps, firstShot: FirstShotGate): MarketingMedia {
  const m = d.config.vendors.media;
  const slots: Partial<Record<ProviderId, { name: string; ref?: string }>>
    = {};
  for (const [name, id] of [["google", "google"],
    ["fal", "fal"], ["elevenlabs", "elevenlabs"],
    ["runpod", "runpod"]] as const) {
    const c = m[name];
    if (gate(d, `vendor:media:${name}`, !!c?.on, c?.keySecret)) {
      slots[id] = slot(d.vault, c?.keySecret);
    }
  }
  const rp = m.runpod;
  const shots = rp?.on && rp.blenderShots && rp.endpointId
    && slots.runpod?.ref ? { shotEngine: "runpod-blender" as const,
      runpodBlender: runpodShotEngine({ endpointId: rp.endpointId,
        openKey: () => d.vault.open(rp.keySecret),
        secondsPerFrame: rp.secondsPerFrame,
        samplesMeasured: rp.samplesMeasured,
        microsPerSecond: priceOf(RUNPOD_STUDIO_PRICES,
          "serverless:gpu-24gb-pro-second", 1),
        capMicros: Math.round(rp.blenderMaxUsd * 1_000_000) }) } : {};
  const inner = createStudioMedia({ files: d.ports.files, clock: d.clock,
    ...shots });
  d.parts.on("media:studio", "renders on the studio; buys nothing");
  return Object.keys(slots).length === 0 ? inner : createGeneratingMedia({
    inner, firstShot, files: d.ports.files, clock: d.clock,
    noteCheck: d.noteCheck ?? motionNoteCheck(d.ownNotes
      ? { own: d.ownNotes } : {}), keys: { secrets:
      d.ports.secrets, cap: d.cap.adapter, holder: d.config.holder, slots },
    ...(d.http?.media ? { http: d.http.media } : {}) });
}

/** The data file's table with the operator's rows laid over it. */
const withRows = (t: ReturnType<typeof priceTable>,
  rows: Record<string, PriceRow> = {}) => ({ ...t, models:
  { ...t.models, ...rows } });

/** What the report says of payments: Telr first, then Stripe, and each
 * missing secret by name. */
function payParts(d: VendorDeps) {
  const t = d.config.vendors.telr, s = d.config.vendors.stripe;
  const lacking = [t.storeSecret, t.authSecret, t.webhookSecret]
    .map((n, i) => d.vault.has(n) ? undefined : n
      ?? ["storeSecret", "authSecret", "webhookSecret"][i])
    .filter((n): n is string => n !== undefined);
  if (t.on && lacking.length === 0) {
    d.parts.on("payments", `Telr hosted page, ${t.mode} mode`); return;
  }
  if (t.on) d.parts.notConnected("payments:telr", "Telr is on and "
    + `lacks the secrets: ${lacking.join(", ")}`);
  if (s.on) gate(d, "payments", true, s.keySecret);
  else if (!t.on) d.parts.off("payments",
    "the scripted provider stands: no payment is taken");
  else d.parts.notConnected("payments", "no provider opens: the "
    + "scripted one stands and no payment is taken");
}

export function buildVendors(d: VendorDeps): Vendors {
  const c = d.config, ledgers = ledgerService(d.ports.store, d.time.iso);
  const model = c.vendors.model;
  const found: { maps?: Source; speed?: unknown } = {};
  const locks = lockBook(pgKeyValue(d.db, "asset-locks", d.time.iso));
  const firstShot = hostFirstShot(locks, undefined, {
    store: d.ports.store, ...(d.shotDeps ? { deps: d.shotDeps } : {}) });
  const out: Vendors = { publicFigures: figures(d, found), firstShot,
    locks,
    get mapsSource() { return found.maps; },
    get speed() { return found.speed as Vendors["speed"]; },
    media: media(d, firstShot),
    metered: { secrets: d.ports.secrets, cap: d.cap.adapter,
      holder: c.holder, key: { name: model.keySecret ?? "(not named)",
        ...(model.on && d.vault.ref(model.keySecret)
          ? { ref: d.vault.ref(model.keySecret)! } : {}) },
      prices: withRows(priceTable(), d.prices),
      today: () => d.time.iso().slice(0, 10),
      ...(d.http?.model ? { http: d.http.model } : {}) },
    pay: async (given) => {
      const t = c.vendors.telr, s = c.vendors.stripe;
      if (t.on) {
        const r = await chooseTelr({ secrets: d.ports.secrets,
          adapter: d.cap.adapter, holder: c.holder, mode: t.mode,
          storeRef: d.vault.ref(t.storeSecret),
          authRef: d.vault.ref(t.authSecret),
          webhookRef: d.vault.ref(t.webhookSecret),
          ...(t.webhookUrl ? { webhookUrl: t.webhookUrl } : {}) },
        given ?? scriptedPay().port, d.http?.telr);
        if (r.name === "telr") return r;
      }
      const r = await choosePay({ secrets: d.ports.secrets,
        adapter: d.cap.adapter, holder: c.holder,
        keyRef: s.on ? d.vault.ref(s.keySecret) : undefined,
        webhookRef: s.on ? d.vault.ref(s.webhookSecret) : undefined },
      given ?? scriptedPay().port, d.http?.stripe);
      return r;
    } };
  payParts(d);
  if (gate(d, "email", c.email.on, c.email.keySecret)) {
    out.email = createEmailConnector({ secrets: d.ports.secrets,
      adapter: d.cap.adapter, clock: d.clock, region: c.email.region,
      keyRef: () => d.vault.ref(c.email.keySecret), ledger:
        ledgers.email(), ...(d.http?.email ? { http: d.http.email }
        : {}) });
  }
  if (gate(d, "whatsapp", c.whatsapp.on, c.whatsapp.tokenSecret)) {
    out.whatsapp = createWhatsAppConnector({ secrets: d.ports.secrets,
      adapter: d.cap.adapter, clock: d.clock, ledger: ledgers.whatsapp(),
      account: async () => undefined,
      ...(d.http?.whatsapp ? { http: d.http.whatsapp } : {}) });
  }
  return out;
}
