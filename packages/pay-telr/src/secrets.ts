// Which provider the host uses: Telr when its three secrets are
// stored (opened through the Secrets port, for an adapter that holds
// the purpose `payment-provider`), the scripted one otherwise.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { PayPort } from "@payroll/marketing-signup";
import type { Http } from "./http";
import { telrPay } from "./index";
import type { Mode } from "./options";

/** The purpose all three secrets are sealed under. */
export const PURPOSE = "payment-provider";

export type TelrSecrets = {
  secrets: MarketingSecrets; adapter: MarketingAdapterCapability;
  /** The client slug the operator sealed the secrets under. */
  holder: string; storeRef?: string | undefined;
  authRef?: string | undefined; webhookRef?: string | undefined;
  mode?: Mode; webhookUrl?: string;
};

async function open(s: TelrSecrets, ref: string | undefined):
Promise<string | null> {
  if (!ref) return null;
  const r = await s.secrets.open(s.holder, ref, s.adapter);
  return r.ok && r.value ? r.value : null;
}

/** The chosen provider and its name, for a page to say. */
export async function chooseTelr(s: TelrSecrets, scripted: PayPort,
  http?: Http): Promise<{ port: PayPort; name: "telr" | "scripted" }> {
  const all = await Promise.all([open(s, s.storeRef), open(s, s.authRef),
    open(s, s.webhookRef)]);
  if (all.some((v) => !v)) return { port: scripted, name: "scripted" };
  return { name: "telr", port: telrPay({
    store: () => open(s, s.storeRef), authKey: () => open(s, s.authRef),
    webhookSecret: () => open(s, s.webhookRef),
    ...(s.mode ? { mode: s.mode } : {}),
    ...(s.webhookUrl ? { webhookUrl: s.webhookUrl } : {}),
    ...(http ? { http } : {}) }) };
}
