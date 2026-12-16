// Shared test helpers: an Http seam that answers from a recording made
// on 16 Dec 2026 (tests/fixtures/*.json, one per kind of provider).
import { readFileSync } from "node:fs";
import type { Http } from "@payroll/marketing-site-deploy";
import { dohLookup } from "../src/doh";

type Rec = { status?: number; body?: string; error?: string };
export type Fixture = { domain: string; http: Record<string, Rec> };
type Entry = Omit<Rec, "body"> & { urlParts: string[]; bodyLines?: string[] };

/** Fixtures keep long text as 60-character pieces (the line rule). */
export function fixture(name: string): Fixture {
  const raw = JSON.parse(readFileSync(
    new URL(`./fixtures/${name}.json`, import.meta.url), "utf8")) as
    { domain: string; http: Entry[] };
  const http: Record<string, Rec> = {};
  for (const { urlParts, bodyLines, ...rest } of raw.http) {
    http[urlParts.join("")] = { ...rest,
      ...(bodyLines ? { body: bodyLines.join("") } : {}) };
  }
  return { domain: raw.domain, http };
}

const enc = (s: string) => new TextEncoder().encode(s);

/** Answers from the recording; `extra` adds or replaces answers. A DNS
 * name the recording lacks is "no such name"; any other URL is a fault. */
export function scripted(f: Fixture, extra: Record<string, Rec> = {}): Http {
  const all = { ...f.http, ...extra };
  return async (r) => {
    const hit = all[r.url];
    if (hit?.error) throw new Error(hit.error);
    if (hit) return { status: hit.status ?? 200, headers: {},
      body: enc(hit.body ?? "") };
    if (r.url.startsWith("https://dns.google/resolve")) {
      return { status: 200, headers: {}, body: enc('{"Status":3}') };
    }
    throw new Error(`unscripted request ${r.url}`);
  };
}

export const lookupOf = (f: Fixture, extra: Record<string, Rec> = {}) =>
  dohLookup(scripted(f, extra));

/** The DoH url for one name and type. */
export const doh = (name: string, type: string) =>
  `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`;

export const dohAnswer = (type: number, ...data: string[]): Rec => ({
  status: 200, body: JSON.stringify({ Status: 0,
    Answer: data.map((d) => ({ type, data: d })) }) });

export const NOW = new Date("2026-12-16T10:00:00.000Z");
export const hours = (n: number) => new Date(NOW.getTime() + n * 3_600_000);
