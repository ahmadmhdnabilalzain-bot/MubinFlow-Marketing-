// The door for `order_pictures`: our look at the bytes, then what the
// client said of them, then of the page they came from.
import {
  marketingLookGate,
} from "./consent-look";
import { marketingConsentMay, type MarketingRule }
  from "./consent-door";
import type { MarketingToolEnv } from "./toolhost-types";

export type MarketingPictureDoor =
  | { ok: true; line: string; yes: boolean; print: string;
    consent: string | undefined }
  | { ok: false; why: string };

export async function marketingPictureDoor(env: MarketingToolEnv,
  p: { bytes: Uint8Array; extension: string; name: string;
    id?: string | undefined; rule: MarketingRule }):
  Promise<MarketingPictureDoor> {
  const now = await env.ports.clock.now();
  if (!now.ok) return { ok: false, why: "no clock" };
  const look = await marketingLookGate(env.ports.store, {
    client: env.run.client, bytes: p.bytes, extension: p.extension,
    name: p.name, at: now.instant, looker: env.opts.looker });
  if (!look.ok) return look;
  const may = await marketingConsentMay(env.ports.store, env.run.client,
    { kind: "picture", subject: look.print, id: p.id }, p.rule);
  return may.ok ? { ok: true, line: may.line, yes: may.yes,
    print: look.print, consent: may.id } : may;
}
