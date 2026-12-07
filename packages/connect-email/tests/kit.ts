// Shared by the tests: a made-up client, an in-memory host, a key made
// at run time (never a real one) and a scripted stand-in for Mailgun.
// Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createEmailConnector } from "../src";
import type { EmailOptions, Http, HttpRequest, HttpResponse } from "../src";

export const CLIENT = "demo-bakery";
export const DOMAIN = "mail.demobakery.example";
/** Monday 11:00 Gulf time. */
export const START = "2026-12-07T07:00:00.000Z";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown): HttpResponse => ({
  status, headers: { "content-type": "application/json" },
  body: enc(JSON.stringify(v)) });

export const rec = (t: string, name: string, value: string,
  valid = "valid") => ({ record_type: t, name, value, valid,
  is_active: true, cached: [] });
export const goodDomain = (over: object = {}) => ({ domain: {
  name: DOMAIN, state: "active", is_disabled: false, type: "custom",
  ...over }, sending_dns_records: [
  rec("TXT", DOMAIN, "v=spf1 include:mailgun.org ~all"),
  rec("TXT", `k1._domainkey.${DOMAIN}`, "k=rsa; p=MIGf"),
  rec("CNAME", `email.${DOMAIN}`, "mailgun.org")] });

export type Fields = Record<string, string>;
/** The form fields of a request Mailgun was sent. */
export function fieldsOf(r: HttpRequest): Fields {
  const t = new TextDecoder().decode(r.body ?? new Uint8Array());
  const out: Fields = {};
  for (const m of t.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)) {
    out[m[1] as string] = m[2] as string;
  }
  return out;
}

export type World = {
  domain: object; lists: Record<string, object[]>; events: object[];
  /** Posts answered: by address, a function that may refuse. */
  post?: (to: string, n: number) => HttpResponse | "throw" | undefined;
  /** The `paging` of the bounces list. */
  paging?: object;
};
/** A scripted Mailgun for one domain. */
export function mailgun(w: World) {
  const seen: HttpRequest[] = [];
  let n = 0;
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    const p = u.pathname;
    if (r.method === "GET" && p === `/v4/domains/${DOMAIN}`) {
      return json(200, w.domain);
    }
    const list = /^\/v3\/[^/]+\/(bounces|complaints|unsubscribes)$/
      .exec(p);
    if (r.method === "GET" && list) {
      return json(200, { items: w.lists[list[1] as string] ?? [],
        paging: list[1] === "bounces" ? w.paging ?? {} : {} });
    }
    if (r.method === "GET" && p === `/v3/${DOMAIN}/events`) {
      const name = u.searchParams.get("event");
      return json(200, { items: w.events.filter((e: any) =>
        e.event === name), paging: {} });
    }
    if (r.method === "POST" && p === `/v3/${DOMAIN}/messages`) {
      const to = fieldsOf(r)["to"] ?? "";
      const a = w.post?.(to, ++n);
      if (a === "throw") throw new Error("socket closed");
      return a ?? json(200, { id: `<${randomUUID()}@${DOMAIN}>`,
        message: "Queued. Thank you." });
    }
    return json(404, { message: "no route" });
  };
  return { http, seen, posts: () => seen.filter((r) =>
    r.method === "POST") };
}

export const given = "2026-01-10T08:00:00.000Z";
export const consent = { consent: "marketing-email" as const,
  givenAt: given, how: "double-opt-in" as const };
export const person = (id: string, withConsent: object | null = consent) =>
  ({ id, address: `${id}@customers.example`,
    ...(withConsent ? { consent: withConsent } : {}) });

export const DMARC = ['"v=DMARC1; p=none; rua=mailto:r@x.example"'];

/** A whole in-memory rig. */
export async function rig(w: Partial<World> = {},
  extra: Partial<EmailOptions> = {}, start = START) {
  const host = marketingMemoryHost({ start });
  const key = "MG-" + randomUUID();
  const sealed = await host.ports.secrets.seal(CLIENT,
    { purpose: "platform-token", value: key });
  if (!sealed.ok) throw new Error("seal");
  const ref = sealed.ref;
  const world: World = { domain: goodDomain(), lists: {}, events: [],
    ...w };
  const m = mailgun(world);
  const email = createEmailConnector({ secrets: host.ports.secrets,
    adapter: host.capabilities.adapter, clock: host.ports.clock,
    keyRef: (c) => c === CLIENT ? ref : undefined, http: m.http,
    dns: async () => DMARC, ...extra });
  return { host, key, email, world, ...m,
    cap: host.capabilities.worker };
}
export type Rig = Awaited<ReturnType<typeof rig>>;

export const campaign = (over: object = {}) => ({
  idempotencyKey: "send-" + randomUUID(), domain: DOMAIN,
  from: { address: `hello@${DOMAIN}`, name: "Demo Bakery" },
  subject: "Eid baking box", campaign: "eid-box",
  html: "<p>Fresh bread.</p><a href=\"{unsubscribe}\">Unsubscribe</a>",
  text: "Fresh bread. Unsubscribe: {unsubscribe}",
  listSource: "own-signups",
  recipients: ["amal", "bader", "chitra", "dev", "esha"].map((n, i) =>
    person(n, i === 3 ? null : i === 4
      ? { ...consent, withdrawnAt: "2026-06-01T08:00:00.000Z" }
      : consent)),
  unsubscribe: { urlTemplate: "https://demobakery.example/u/{id}",
    mailto: "stop@demobakery.example" }, ...over });
