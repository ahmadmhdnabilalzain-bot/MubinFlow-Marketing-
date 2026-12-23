// Normalise, then hash with SHA-256 (lower-case hex), as each platform
// specifies. A field that is empty after normalising is left out.
import { createHash } from "node:crypto";

export type Contact = {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  postcode?: string;
  /** Two-letter ISO country. */
  country?: string;
  /** YYYY-MM-DD. */
  birthDate?: string;
  gender?: "f" | "m";
  /** Your own customer id. Hash it as well. */
  externalId?: string;
};

export const sha256 = (s: string): string =>
  createHash("sha256").update(s, "utf8").digest("hex");

const clean = (s?: string): string => (s ?? "").trim().toLowerCase();

export function email(s?: string, google = false): string {
  const e = clean(s);
  if (!e.includes("@")) return "";
  if (!google) return e;
  const [u, d] = e.split("@") as [string, string];
  const gm = d === "gmail.com" || d === "googlemail.com";
  return gm ? `${u.replace(/\./g, "")}@gmail.com` : e;
}

/** Digits with the country code, no plus: 971501234567. */
export function phoneDigits(s?: string, cc = "971"): string {
  let d = (s ?? "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = cc + d.slice(1);
  // A UAE mobile typed without its zero or its country code.
  else if (cc === "971" && /^5\d{8}$/.test(d)) d = cc + d;
  // "+971 (0)50": the trunk zero is not part of the number.
  if (d.startsWith(`${cc}0`)) d = cc + d.slice(cc.length + 1);
  return d.length >= 8 ? d : "";
}

export const name = (s?: string): string =>
  clean(s).replace(/[\d!-/:-@[-`{-~]/g, "");

export const alpha = (s?: string): string =>
  clean(s).replace(/[^\p{L}]/gu, "");

export const postcode = (s?: string): string =>
  clean(s).replace(/\s|-/g, "");

export const country = (s?: string): string => {
  const c = clean(s);
  return /^[a-z]{2}$/.test(c) ? c : "";
};

export const dobCompact = (s?: string): string =>
  /^\d{4}-\d{2}-\d{2}$/.test(s ?? "") ? (s as string).replace(/-/g, "") : "";

export const hashed = (v: string): string | undefined =>
  v ? sha256(v) : undefined;
