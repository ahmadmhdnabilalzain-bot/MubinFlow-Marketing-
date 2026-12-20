import type { ReactElement } from "react";
import type { MarketingLang } from "../../theme";

export type ElementFamily = "inputs" | "controls" | "loaders" | "states";

/** What the catalogue, the docs and the checks know about an element.
 *  props: "name*|type|what it does" (* = required); tune: the knobs a
 *  maker may turn for one client's brief. */
export type ElementSpec = {
  id: string;
  name: string;
  family: ElementFamily;
  summary: string;
  props: string[];
  tune: string[];
  keyboard: string[];
  motion: string;
  sample: (lang: MarketingLang) => ReactElement;
};

/** The words an element's sample uses, English and formal Arabic. */
export type Words = Record<MarketingLang, Record<string, string>>;
