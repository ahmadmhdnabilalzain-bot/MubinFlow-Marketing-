// Pure form checks, shared by the page script and the tests.
import type { FieldId } from "./content-form";

export interface FormValues {
  name: string; mobile: string; email: string; service: string;
  day: string; slot: string; consent: boolean;
}

export type Errors = Partial<Record<FieldId, true>>;

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
const MOBILE_PREFIXES = ["50", "52", "54", "55", "56", "58"];
export const MAX_DAYS = 60;

export function westernDigits(s: string): string {
  return s.replace(/[٠-٩۰-۹]/g, (c) => {
    const i = ARABIC_INDIC.indexOf(c);
    return String(i >= 0 ? i : PERSIAN.indexOf(c));
  });
}

/** UAE mobile to +9715xxxxxxxx, or null when it does not fit. */
export function normaliseMobile(raw: string): string | null {
  let d = westernDigits(raw).replace(/[\s\-().]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("971")) d = d.slice(3);
  else if (d.startsWith("0")) d = d.slice(1);
  if (!/^\d{9}$/.test(d)) return null;
  if (!MOBILE_PREFIXES.includes(d.slice(0, 2))) return null;
  return "+971" + d;
}

export function validName(s: string): boolean {
  const v = s.trim();
  return v.length >= 2 && v.length <= 80
    && /^[\p{L}\p{M}][\p{L}\p{M}\s'.\-]*$/u.test(v)
    && (v.match(/\p{L}/gu) ?? []).length >= 2;
}

export function validEmail(s: string): boolean {
  const v = s.trim();
  return v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

const DAY_MS = 86400000;

export function validDay(s: string, now: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number) as [number, number, number];
  const picked = Date.UTC(y, m - 1, d);
  if (new Date(picked).getUTCDate() !== d) return false;
  const today = Date.UTC(now.getFullYear(), now.getMonth(),
    now.getDate());
  const gap = (picked - today) / DAY_MS;
  return gap >= 0 && gap <= MAX_DAYS;
}

export function check(v: FormValues, services: string[], now: Date):
  Errors {
  const e: Errors = {};
  if (!validName(v.name)) e.name = true;
  if (!normaliseMobile(v.mobile)) e.mobile = true;
  if (!validEmail(v.email)) e.email = true;
  if (!services.includes(v.service)) e.service = true;
  if (!validDay(v.day, now)) e.day = true;
  if (!["morning", "afternoon", "evening"].includes(v.slot)) {
    e.slot = true;
  }
  if (!v.consent) e.consent = true;
  return e;
}

/** A short reference for the pretend confirmation. */
export function reference(seed: string, now: Date): string {
  let h = 7;
  for (const c of seed + now.getTime()) {
    h = (h * 31 + c.charCodeAt(0)) >>> 0;
  }
  return "SD-" + h.toString(36).toUpperCase().padStart(6, "0").slice(-6);
}
