// The checks made before any request: who may be sent to, and when.
// A recipient who fails is left out and named; hours and the weekly
// cap are the caller's (the UAE pack's figures if it passes none).
import type { WaLedger } from "./ledger";
import { whoOf } from "./ledger";
import {
  UAE_DEFAULTS, type LeftOut, type Recipient, type Rules,
} from "./types";

const WEEK_MS = 7 * 86_400_000;

/** 8 to 15 digits that start with the country code (never a 0), so
 * one person has one spelling; anything else is not a number. */
export function digitsOf(phone: string): string | undefined {
  const s = String(phone).replace(/[\s-]/g, "");
  return /^\+?[1-9]\d{7,14}$/.test(s) ? s.replace("+", "") : undefined;
}

const ms = (v?: string) => v ? Date.parse(v) : NaN;

/** Whether a record proves permission for the kind of template. */
export function consentFault(r: Recipient, marketing: boolean,
  nowMs: number): LeftOut["why"] | undefined {
  const c = r.consent;
  if (!c || c.channel !== "whatsapp" || !c.what?.trim()
    || !c.source?.trim() || !(ms(c.givenAt) <= nowMs)) {
    return "no-consent";
  }
  if (c.withdrawnAt !== undefined) return "withdrawn";
  return marketing && c.purpose !== "marketing" ? "wrong-purpose"
    : undefined;
}

type Split = { ok: { phone: string; digits: string; r: Recipient }[];
  out: LeftOut[] };

/** Splits recipients into those to send to and those left out. A
 * stop noted since the consent was given, and the weekly cap, count
 * for marketing; a repeated number is sent to once. */
export async function admit(ledger: WaLedger, client: string,
  rs: Recipient[], marketing: boolean, nowMs: number, rules: Rules):
  Promise<Split> {
  const cap = rules.weeklyCap ?? UAE_DEFAULTS.weeklyCap;
  const seen = new Set<string>();
  const res: Split = { ok: [], out: [] };
  for (const r of rs) {
    const digits = digitsOf(r.phone);
    const left = (why: LeftOut["why"]) =>
      res.out.push({ phone: r.phone, why });
    if (!digits) { left("invalid-number"); continue; }
    if (seen.has(digits)) { left("duplicate"); continue; }
    seen.add(digits);
    const fault = consentFault(r, marketing, nowMs);
    if (fault) { left(fault); continue; }
    const who = whoOf(client, digits);
    const stop = await ledger.last(client, who, "stop");
    if (stop !== undefined && stop >= ms(r.consent?.givenAt)) {
      left("stopped-since"); continue;
    }
    if (marketing && await ledger.count(client, who, "sent",
      nowMs - WEEK_MS) >= cap) { left("weekly-cap"); continue; }
    res.ok.push({ phone: r.phone, digits, r });
  }
  return res;
}

const minutes = (hhmm: string): number => {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm);
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
};

/** Whether `nowMs` falls inside the hours (local time). */
export function inHours(nowMs: number, rules: Rules): boolean | undefined {
  const h = rules.hours ?? UAE_DEFAULTS.hours;
  const off = "utcOffsetMinutes" in h && h.utcOffsetMinutes !== undefined
    ? h.utcOffsetMinutes : UAE_DEFAULTS.hours.utcOffsetMinutes;
  const from = minutes(h.from);
  const to = minutes(h.to);
  if (Number.isNaN(from) || Number.isNaN(to) || from >= to) {
    return undefined;
  }
  const local = new Date(nowMs + off * 60_000);
  const at = local.getUTCHours() * 60 + local.getUTCMinutes();
  return at >= from && at < to;
}
