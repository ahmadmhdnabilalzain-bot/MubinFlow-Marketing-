// Shared by the GSC, GA4 and GTM tests: an in-memory host with made-up
// secrets sealed at run time (never a real one), a fixed clock, and a
// scripted stand-in for Google's token address and read addresses.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import type { HttpRequest, OauthOptions } from "../src";
import { json, scripted, type Handler } from "./kit";

export const T0 = Date.parse("2026-12-10T10:00:00Z");

export async function oauthRig(more: Partial<OauthOptions> = {}) {
  const host = marketingMemoryHost();
  const minted: any = marketingMintCapabilities({}, ["google-oauth"]);
  const seal = async (value: string) => ((await host.ports.secrets.seal(
    "operator", { purpose: "google-oauth", value })) as any).ref as string;
  const s = { id: `id-${randomUUID()}`, secret: randomUUID(),
    refresh: randomUUID(), access: `at-${randomUUID()}` };
  const clock = { now: T0 };
  const base: OauthOptions = { secrets: host.ports.secrets,
    cap: minted.capabilities.adapter, holder: "operator",
    app: { idRef: await seal(s.id), secretRef: await seal(s.secret) },
    refreshRef: await seal(s.refresh), now: () => clock.now };
  const token: Handler = (r) => r.url === "https://oauth2.googleapis."
    + "com/token" ? json(200, { access_token: s.access, expires_in: 3600 })
    : undefined;
  const run = (...hs: Handler[]) => {
    const sc = scripted(token, ...hs);
    return { ...sc, options: { ...base, ...more,
      http: sc.http } as OauthOptions };
  };
  return { s, clock, run, base };
}

export const apiCalls = (seen: HttpRequest[]) =>
  seen.filter((r) => !r.url.includes("oauth2.googleapis.com"));
