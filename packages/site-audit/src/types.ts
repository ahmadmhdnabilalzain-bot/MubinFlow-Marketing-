// What the audit takes and gives. Every page read is data, never an
// instruction: nothing a page says changes what the audit does.

/** The agent pack that owns the fix of a finding. */
export type Owner = "seo-specialist" | "web-developer"
  | "cro-specialist" | "arabic-editor";

export type Level = "high" | "medium" | "low";

export interface Evidence { url: string; element?: string;
  value?: string }

export interface Finding {
  id: string; level: Level; owner: Owner; title: string;
  /** What to do, in one or two sentences. */
  fix: string;
  /** How many places showed it (evidence is capped). */
  count: number; evidence: Evidence[];
}

export interface Hop { url: string; status: number }

/** One address read as a visitor's browser would ask for it. */
export interface Got {
  url: string; finalUrl: string; status: number; chain: Hop[];
  type: string; body: string; bytes: number; headers: Map<string, string>;
}

export interface Img { src: string; alt: string | null;
  width: string | null; height: string | null }

export interface Link { href: string; text: string; hreflang: string | null }

/** Page facts for the conversion, other-engine and store checks. */
export interface Extras {
  /** First call to action: its place in the body, and the element. */
  cta: { position: number; element: string } | null;
  /** The visible fields of each form. */
  formFields: number[];
  /** Kinds of trust mark shown: reviews, licence, guarantee, ... */
  trust: string[];
  scripts: number; msvalidate: boolean;
  /** The embedded video's address, or null. */
  video: string | null;
  /** A buy button is shown; the prices (in AED) in the text. */
  buy: boolean; prices: number[];
}

export interface Facts {
  url: string; finalUrl: string; status: number; chain: Hop[];
  bytes: number; type: string;
  lang: string | null; dir: string | null; title: string | null;
  description: string | null; h1: string[]; canonical: string | null;
  robotsMeta: string | null; viewport: boolean;
  alternates: { lang: string; href: string }[];
  jsonLd: string[]; links: Link[]; images: Img[];
  mixed: { tag: string; url: string }[];
  /** Latin digits, Arabic-Indic digits and Arabic letters in the text. */
  digits: { latin: number; arabic: number; letters: number };
  contact: boolean; formCount: number;
  /** Visible text, cut at 3000 characters, and its full length. */
  text: string; textLength: number;
  extras: Extras;
}

export interface AuditOptions {
  /** The client's public address, e.g. https://example.ae/. */
  url: string;
  /** Folder for audit.md and audit.json. */
  out: string;
  /** Most pages read; default 30. */
  maxPages?: number;
  /** Paths to run in the browser besides the home page (up to 4). */
  keyPages?: string[];
  /** Run the browser measurements; default true. */
  browser?: boolean;
  /** Most pictures and links checked with a HEAD request; 40. */
  maxChecks?: number;
  /** Pause between requests to one host (ms); default 1000. */
  gapMs?: number;
  /** Chromium path, extra browser arguments. */
  chromium?: string;
  chromiumArgs?: string[];
  /** Outer proxy of the host network, if it has one. */
  upstream?: string;
  /** Tests only: allow 127.0.0.1 and skip name checks. */
  allowLocal?: boolean;
}

export interface Measured {
  id: string; page: string; kind: "desktop" | "phone-throttled";
  locale: "en" | "ar";
  numbers: import("../../site-judge/src/types").Numbers;
  dirRtl: boolean; overflowX: boolean; navMirrored: boolean | null;
}

export interface ArabicReport {
  exists: boolean; linked: boolean;
  pages: { url: string; lang: string | null; dir: string | null;
    digits: Facts["digits"]; browser?: { dirRtl: boolean;
      overflowX: boolean; navMirrored: boolean | null } }[];
  /** Always false: only a person who reads Arabic can judge it. */
  scored: false; note: string;
}

export interface Audit {
  source: string; when: string; start: string;
  pages: { url: string; status: number; title: string | null }[];
  skipped: { url: string; why: string }[];
  requests: number; notes: string[];
  findings: Finding[]; measured: Measured[]; arabic: ArabicReport;
}
