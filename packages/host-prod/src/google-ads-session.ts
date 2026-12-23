// The sealed record of one Google Ads link: the client's refresh token,
// the ad accounts it reaches, the one the client chose and the words
// they wrote for their search ads. One sealed value, so no token sits
// in a plain record and a disconnect forgets all of it.
import {
  marketingOk, marketingRefuse, type MarketingAdapterCapability,
  type MarketingClock, type MarketingSecrets, type MarketingStore,
} from "@payroll/marketing/marketing";

export const PLATFORM = "google-ads" as const;

export type GadsAccount = { id: string; name: string; currency: string;
  manager: boolean; timeZone: string };
/** The one time zone our days are counted in. */
export const GULF = "Asia/Dubai";
export const TIME_ZONE = "this Google Ads account's time zone is not "
  + "Dubai (GMT+4), so its days would not match your budget";
/** What the client wrote for their search ads. */
export type GadsWords = { finalUrl: string; keywords: string[];
  headlines: string[]; descriptions: string[];
  /** Said by the client: the ads may show anywhere in the UAE. */
  wholeUae: boolean };
export type GadsSession = { v: 1; refresh: string;
  accounts: GadsAccount[]; customer?: string; words?: GadsWords };

export type SessionDeps = { store: MarketingStore;
  secrets: MarketingSecrets; adapter: MarketingAdapterCapability;
  clock: MarketingClock };

export const iso = async (d: { clock: MarketingClock }) => {
  const t = await d.clock.now();
  return t.ok ? t.instant : new Date(0).toISOString();
};

export async function sealed(d: SessionDeps, client: string,
  s: GadsSession) {
  const r = await d.secrets.seal(client, { purpose: "platform-token",
    value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

/** The live link's session, its connection and the ref that holds it. */
export async function openGads(d: SessionDeps, client: string) {
  const c = await d.store.get(client, "connection", PLATFORM);
  if (!c.ok || c.record.state === "revoked") return marketingRefuse(
    "not-linked", "Google Ads is not linked");
  if (c.record.state === "lapsed") return marketingRefuse(
    "token-lapsed", "the Google Ads sign-in has lapsed; connect again");
  if (!c.record.secretRef) return marketingRefuse("not-linked",
    "Google Ads is not linked");
  const o = await d.secrets.open(client, c.record.secretRef, d.adapter);
  if (!o.ok) return marketingRefuse("not-linked", "the secret of the "
    + "link could not be opened");
  try {
    const s = JSON.parse(o.value) as GadsSession;
    if (s.v !== 1 || !s.refresh) throw new Error("form");
    return marketingOk({ session: s, record: c.record,
      version: c.version, ref: c.record.secretRef });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}

/** What the link is called on screen: the chosen account. */
export const labelOf = (s: GadsSession) => {
  const a = s.accounts.find((x) => x.id === s.customer);
  return a ? `${a.name || "Google Ads"} (${a.id})`
    : "Google Ads: no account chosen yet";
};

/** Seals the changed session, points the link at it and forgets the
 * old value. */
export async function keepSession(d: SessionDeps, client: string,
  next: GadsSession) {
  const had = await openGads(d, client);
  if (!had.ok) return had;
  const s = await sealed(d, client, next);
  if (!s.ok) return s;
  const w = await d.store.replace(client, "connection", {
    ...had.record, secretRef: s.ref, updatedAt: await iso(d),
    accountLabelData: labelOf(next).slice(0, 200) }, had.version);
  await d.secrets.forget(client, w.ok ? had.ref : s.ref, d.adapter);
  return w.ok ? marketingOk() : marketingRefuse("platform-error",
    w.message);
}
