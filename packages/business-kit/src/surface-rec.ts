// What a digital card page or an email signature is made of, as data
// for the card gates (LEDGER 4tb; tools/lib/card-ban-surface.mjs).
// Each generator builds it from the same cells it writes the markup
// from, so the record cannot say something the file does not.
export type SurfLine = {
  role: "name" | "title" | "org" | "detail" | "label" | "tagline";
  kind?: "phone" | "whatsapp" | "email" | "web" | "address" | "hours" |
    "qr";
  text: string; sizePx: number; weight: number; hex: string;
  /** Letter-spacing in em. */
  tracking: number; underline: boolean;
  /** Set in a left-to-right island (dir="ltr") inside Arabic text. */
  island: boolean;
};
export type SurfBox = { role: string; wPx: number; hPx: number;
  hex?: string; bg?: string; ecc?: string; logoInside?: boolean };
export type SurfRec = {
  surface: "digital" | "signature"; lang: "en" | "ar"; dir: "ltr" | "rtl";
  /** The direction and language the markup declares. */
  htmlDir: "ltr" | "rtl"; htmlLang: "en" | "ar";
  insetPx: number; ground?: string;
  lines: SurfLine[]; boxes: SurfBox[];
  /** Text pairs [foreground, background] the page sets. */
  pairs: [string, string][];
  /** Every colour the surface sets. */
  hexes: string[];
};

/** The address as a person says it: no https:// or www. (ban 51). */
export const bareWeb = (w: string): string => w.replace(/^https?:\/\//i, "")
  .replace(/^www\./i, "").replace(/\/$/, "");
