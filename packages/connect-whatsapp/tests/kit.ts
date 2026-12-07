// Shared by the tests: a made-up client, an in-memory host, secrets
// made at run time, and a scripted stand-in for Meta's Cloud API.
// Nothing here makes a live call.
import { createHmac, randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { createWhatsAppConnector } from "../src";
import type {
  Http, HttpRequest, HttpResponse, SendInput, WhatsAppOptions,
} from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T09:00:00.000Z"; // 13:00 Gulf time
export const WABA = "1001"; export const PHONE_ID = "2002";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown): HttpResponse => ({
  status, headers: { "content-type": "application/json" },
  body: enc(JSON.stringify(v)) });

const tpl = (name: string, status: string, category: string,
  text = "Hi {{1}}, our offer: {{2}}") => ({ id: "9" + name.length
  + status.length, name, language: "en", category, status,
quality_score: { score: "GREEN" }, components: [{ type: "BODY", text }] });
export const TEMPLATES = [
  tpl("spring_offer", "APPROVED", "MARKETING"),
  tpl("new_offer", "PENDING", "MARKETING"),
  tpl("booking_reminder", "APPROVED", "UTILITY", "Hi {{1}}, see you"),
];

export type Rule = (r: HttpRequest, u: URL) => HttpResponse | undefined;
export function scripted(...rules: Rule[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const f of rules) { const a = f(r, u); if (a) return a; }
    return json(404, { error: { code: 100, message: "no route" } });
  };
  return { http, seen };
}
export const sends = (seen: HttpRequest[]) => seen.filter((r) =>
  r.method === "POST" && r.url.includes("/messages"));
let n = 0;
/** A healthy Meta: templates, sends (each its own id), the number. */
export const healthy: Rule[] = [
  (r, u) => r.method === "GET" && u.pathname.endsWith("/message_templates")
    ? json(200, { data: TEMPLATES }) : undefined,
  (r, u) => r.method === "POST" && u.pathname.endsWith("/messages")
    ? json(200, { messages: [{ id: `wamid.${++n}` }] }) : undefined,
  (r, u) => r.method === "GET" && u.pathname.endsWith(`/${PHONE_ID}`)
    ? json(200, { quality_rating: "GREEN", status: "CONNECTED",
      whatsapp_business_manager_messaging_limit: "TIER_250" })
    : undefined,
];

export const APP_SECRET = "app-secret-" + randomUUID();
export async function rig(rules: Rule[] = healthy,
  extra: Partial<WhatsAppOptions> = {}) {
  const host = marketingMemoryHost({ start: START });
  const token = "TOKEN-" + randomUUID();
  const ref = (await host.ports.secrets.seal(CLIENT, {
    purpose: "platform-token", value: token }) as any).ref as string;
  const app = marketingMintCapabilities({}, ["platform-app"]);
  if (!app.ok) throw new Error("caps");
  const appRef = (await host.ports.secrets.seal("operator", {
    purpose: "platform-app", value: APP_SECRET }) as any).ref as string;
  const s = scripted(...rules);
  const wa = createWhatsAppConnector({ secrets: host.ports.secrets,
    clock: host.ports.clock, adapter: host.capabilities.adapter,
    http: s.http, account: async () => ({ tokenRef: ref,
      businessAccountId: WABA, phoneNumberId: PHONE_ID }),
    webhook: { holder: "operator", secretRef: appRef,
      verifyToken: "verify-me", adapter: app.capabilities.adapter },
    stopWords: ["stop"], ...extra });
  return { host, wa, token, seen: s.seen,
    cap: host.capabilities.worker };
}
export type Rig = Awaited<ReturnType<typeof rig>>;

export const consent = (over: object = {}) => ({ channel: "whatsapp" as
  const, what: "Offers from Demo Bakery on WhatsApp, form v2",
purpose: "marketing" as const, givenAt: "2026-11-01T10:00:00.000Z",
how: "website" as const, source: "signup-form-v2", ...over });
export const person = (phone: string, c: object | null = {}) => ({
  phone, params: ["Amal", "10% off"], ...(c === null ? {}
    : { consent: consent(c) }) });
export const input = (over: Partial<SendInput> = {}): SendInput => ({
  idempotencyKey: "campaign-1",
  listSource: { kind: "own-collected", description: "signup form v2" },
  template: { name: "spring_offer", language: "en" },
  recipients: [person("+971500000001"), person("+971500000002"),
    person("+971500000003", null),
    person("+971500000004", { withdrawnAt: "2026-11-20T10:00:00.000Z" }),
    person("+971500000005")], ...over });
/** A call-back as Meta signs it. */
export const signed = (body: object) => {
  const raw = JSON.stringify(body);
  return { raw, sig: "sha256=" + createHmac("sha256", APP_SECRET)
    .update(raw).digest("hex") };
};
export const hook = (field: string, value: object) => ({
  object: "whatsapp_business_account", entry: [{ id: WABA, changes: [
    { field, value }] }] });
