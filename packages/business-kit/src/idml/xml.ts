// Tiny XML helpers for the IDML parts. Values are escaped; names are ours.
export const esc = (s: string | number): string =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const HEAD =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
export const NS = 'xmlns:idPkg="http://ns.adobe.com/AdobeInDesign/idml/1.0/' +
  'packaging" DOMVersion="8.0"';

export type Attrs = Record<string, string | number | boolean | undefined>;

export function el(name: string, a: Attrs = {}, kids: string[] | string =
  []): string {
  const at = Object.entries(a).filter(([, v]) => v !== undefined)
    .map(([k, v]) => ` ${k}="${esc(v as string)}"`).join("");
  const inner = typeof kids === "string" ? kids : kids.join("");
  return inner ? `<${name}${at}>${inner}</${name}>` : `<${name}${at}/>`;
}

/** A number as IDML writes it: at most three decimals. */
export const n = (v: number): string =>
  (Math.round(v * 1000) / 1000).toString();
