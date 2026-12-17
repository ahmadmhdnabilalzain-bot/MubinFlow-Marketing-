import type { ReactElement } from "react";
import type { MarketingLang } from "./theme";
import type { Sample } from "./samples";

export type MarketingFamily = "hero" | "nav" | "pricing" | "proof"
  | "features" | "forms" | "footer" | "gallery" | "numbers" | "flow"
  | "faq" | "cta" | "cards" | "overlay";

/** What the docs, the catalogue and the tests know about a component.
 *  Strings are packed to keep lines short:
 *  props   "name*|type|what it does"   (* = required)
 *  parts   "part|element|role or name|text that must be in the HTML"  */
export type MarketingSpec = {
  id: string;
  name: string;
  family: MarketingFamily;
  summary: string;
  props: string[];
  parts: string[];
  keyboard: string[];
  screenReader: string[];
  motion: string;
  sample: (s: Sample, lang: MarketingLang) => ReactElement;
};

export type PropDoc = { name: string; required: boolean; type: string;
  doc: string };
export type PartDoc = { part: string; element: string; role: string;
  match: string };

export function parseProps(spec: MarketingSpec): PropDoc[] {
  return spec.props.map((row) => {
    const [n, type, doc] = row.split("|");
    if (!n || !type || !doc) throw new Error(`${spec.id}: bad prop ${row}`);
    return { name: n.replace("*", ""), required: n.endsWith("*"), type,
      doc };
  });
}

export function parseParts(spec: MarketingSpec): PartDoc[] {
  return spec.parts.map((row) => {
    const [part, element, role, match] = row.split("|");
    if (!part || !element || !role || !match)
      throw new Error(`${spec.id}: bad part ${row}`);
    return { part, element, role, match };
  });
}
