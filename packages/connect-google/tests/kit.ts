// Shared by the tests: an in-memory host, a key made at run time
// (never a real key), and a scripted stand-in for Google's HTTP.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import type { GoogleOptions, Http, HttpRequest, HttpResponse,
  KeyConfig, Service } from "../src";

export const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });

export type Handler = (r: HttpRequest) => HttpResponse | undefined;
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    for (const h of hs) { const a = h(r); if (a) return a; }
    return json(404, { error: { code: 404, status: "NOT_FOUND",
      message: "no route" } });
  };
  return { http, seen };
}

/** A rig with a made-up key sealed for each service asked for. */
export async function rig(on: Service[] = ["places", "youtube",
  "pagespeed"], more: Partial<GoogleOptions> = {}) {
  const host = marketingMemoryHost();
  const key = randomUUID();
  const minted: any = marketingMintCapabilities({}, ["google-places",
    "google-youtube", "google-pagespeed"]);
  const slots: KeyConfig["slots"] = {};
  for (const s of ["places", "youtube", "pagespeed"] as Service[]) {
    const sealed: any = on.includes(s) ? await host.ports.secrets.seal(
      "operator", { purpose: `google-${s}`, value: key }) : null;
    slots[s] = { name: `google-${s}-key`,
      ...(sealed ? { ref: sealed.ref as string } : {}) };
  }
  const keys: KeyConfig = { secrets: host.ports.secrets,
    cap: minted.capabilities.adapter, holder: "operator", slots };
  return { key, keys, options: { keys, ...more } as GoogleOptions };
}

export const header = (r: HttpRequest, n: string) => r.headers[n];
