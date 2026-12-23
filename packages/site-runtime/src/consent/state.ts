// One consent state for the whole site: the banner writes it, page tags
// and the server-side conversions package read it. Nothing here touches
// the DOM, so the server can import it. It states what a visitor chose;
// it makes no claim that a site meets any law or standard.
export const CATEGORIES = ["necessary", "analytics", "marketing",
  "preferences"] as const;
export type Category = (typeof CATEGORIES)[number];
export const COOKIE_NAME = "mf_consent";
export const VERSION = 1;

export interface ConsentState {
  version: typeof VERSION;
  /** True once the visitor has made a choice (accept, reject or save). */
  decided: boolean;
  at: string | null;
  categories: Record<Category, boolean>;
}

/** The banner's language for a page's `lang` value. */
export const langOf = (tag: string): "en" | "ar" =>
  /^ar(-|$)/i.test(tag) ? "ar" : "en";

/** Before any choice: only what the site cannot work without. */
export function undecided(): ConsentState {
  return { version: VERSION, decided: false, at: null, categories: {
    necessary: true, analytics: false, marketing: false,
    preferences: false } };
}

export function decide(choice: Partial<Record<Category, boolean>>,
  now: Date = new Date()): ConsentState {
  const s = undecided();
  for (const c of CATEGORIES) {
    if (c !== "necessary" && choice[c] === true) s.categories[c] = true;
  }
  s.decided = true;
  s.at = now.toISOString();
  return s;
}

/** The one question every tag and every server send asks. An undecided
 * visitor has agreed to nothing beyond the necessary. */
export function allows(s: ConsentState | null, c: Category): boolean {
  if (c === "necessary") return true;
  return !!s && s.decided && s.categories[c] === true;
}

export function encode(s: ConsentState): string {
  return encodeURIComponent(JSON.stringify(s));
}

/** Reads a stored value; anything malformed counts as undecided. */
export function decode(raw: string | null | undefined): ConsentState {
  if (!raw) return undecided();
  try {
    const v = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>;
    if (v.version !== VERSION || typeof v.categories !== "object"
      || v.categories === null) return undecided();
    const out = decide(v.categories as Record<Category, boolean>);
    out.decided = v.decided === true;
    out.at = typeof v.at === "string" ? v.at : null;
    if (!out.decided) return undecided();
    return out;
  } catch { return undecided(); }
}

/** Server side: the state from a `Cookie` request header. */
export function fromCookieHeader(header: string | null | undefined):
ConsentState {
  for (const part of (header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === COOKIE_NAME) {
      return decode(part.slice(i + 1).trim());
    }
  }
  return undecided();
}

export type ModeValue = "granted" | "denied";
export interface ConsentMode {
  analytics_storage: ModeValue; ad_storage: ModeValue;
  ad_user_data: ModeValue; ad_personalization: ModeValue;
  functionality_storage: ModeValue; personalization_storage: ModeValue;
  security_storage: "granted";
}

/** The Google consent-mode signals for this state. */
export function consentMode(s: ConsentState | null): ConsentMode {
  const g = (c: Category): ModeValue => allows(s, c) ? "granted" : "denied";
  return { analytics_storage: g("analytics"), ad_storage: g("marketing"),
    ad_user_data: g("marketing"), ad_personalization: g("marketing"),
    functionality_storage: g("preferences"),
    personalization_storage: g("preferences"),
    security_storage: "granted" };
}
