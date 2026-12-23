// The application behind a sign-in this host writes itself (Google Ads
// and Threads): its id and secret are opened for one call only, and the
// return address must be the one the host's configuration names.
import {
  marketingRefuse, type MarketingAdapterCapability, type MarketingClock,
  type MarketingSecrets,
} from "@payroll/marketing/marketing";

export type AppRefs = { holder: string;
  adapter: MarketingAdapterCapability; idRef: string; secretRef: string };

export type SignInDeps = { secrets: MarketingSecrets;
  clock: MarketingClock; app: AppRefs; redirectUris: string[] };

export const nowMs = async (d: { clock: MarketingClock }) => {
  const t = await d.clock.now();
  return t.ok ? Date.parse(t.instant) : Number.NaN;
};

export async function appOf(d: SignInDeps) {
  const [id, sec] = await Promise.all([
    d.secrets.open(d.app.holder, d.app.idRef, d.app.adapter),
    d.secrets.open(d.app.holder, d.app.secretRef, d.app.adapter)]);
  return id.ok && sec.ok ? { ok: true as const, id: id.value,
    secret: sec.value } : marketingRefuse("not-linked",
    "the application's id or secret could not be opened");
}

export const redirectOk = (d: SignInDeps, uri: unknown): uri is string =>
  typeof uri === "string" && d.redirectUris.includes(uri);
