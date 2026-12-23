export type MarketingLang = "en" | "ar";

export type MarketingTemplateFamily = "landing" | "saas" | "commerce"
  | "ai" | "dashboard" | "app-screen" | "section" | "design-system";

export type MarketingTemplateValue = string | number | boolean;

export type MarketingControl =
  | { kind: "colour"; key: string; label: string; default: string }
  | { kind: "range"; key: string; label: string; min: number;
    max: number; step: number; default: number }
  | { kind: "toggle"; key: string; label: string; default: boolean }
  | { kind: "choice"; key: string; label: string; options: string[];
    default: string };

export type MarketingTemplateSettings =
  Record<string, MarketingTemplateValue>;

/** Words a template shows; every field can be replaced by the caller. */
export interface MarketingCopy {
  brand: string;
  city: string;
  nav: string[];
  eyebrow: string;
  title: string;
  lead: string;
  cta: string;
  cta2: string;
  proof: string;
  features: { title: string; text: string }[];
  stats: { value: string; label: string }[];
  /** `rating` (1 to 5) only when the client gave one, on file. */
  quotes: { text: string; name: string; role: string;
    rating?: number }[];
  faq: { q: string; a: string }[];
  plans: { name: string; price: string; note: string;
    points: string[] }[];
  steps: { title: string; text: string }[];
  rows: { name: string; value: string; delta: string }[];
  footer: { head: string; links: string[] }[];
  form: { name: string; email: string; message: string; send: string };
}

export interface MarketingBlockCtx {
  h: import("./copy-heads").MarketingHeads;
  /** True when the template wears a picture (CSS variable --art). */
  art: boolean;
  s: MarketingTemplateSettings;
  t: MarketingCopy;
  lang: MarketingLang;
  /** A preview: forms send nothing and say so. */
  preview?: boolean;
  /** The client's own data for the site blocks; never a sample. */
  site?: import("./site-data").SiteData;
}

export interface MarketingBlock {
  id: string;
  name: string;
  /** Own controls beyond the shared ones. */
  controls: MarketingControl[];
  render: (c: MarketingBlockCtx) => string;
}

export interface MarketingTemplateDef {
  id: string;
  name: string;
  family: MarketingTemplateFamily;
  about: string;
  /** The industry whose sample words it wears. */
  sample: string;
  /** Block ids, top to bottom. */
  blocks: string[];
  /** Own controls beyond the shared ones. */
  controls: MarketingControl[];
  /** "page" scrolls; "screen" is one phone frame. */
  shape: "page" | "screen";
}

/** One file of a download: text, or bytes for a picture. */
export interface MarketingTemplateFile {
  path: string; text: string; bytes?: Uint8Array;
}
