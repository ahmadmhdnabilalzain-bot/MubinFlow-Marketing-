// The shapes of a provider set-up guide (LEDGER 4mb addendum). One guide
// per provider, written from that provider's own help pages, each cited.
// Nothing in a guide is guessed: a step with no source page is not in.
export type Lang = "en" | "ar";
export type Text = Record<Lang, string>;
export const LANGS: readonly Lang[] = ["en", "ar"];

/** One record the client must add, with its exact values. */
export type GuideRecord = {
  type: "A" | "CNAME"; name: string; value: string; ttl: number;
};
export type GuideSource = { url: string; about: string };
export type GuideStep = {
  id: string;
  /** Repeated once for each record, with that record's values. */
  each?: true;
  /** Placeholders: {domain} {type} {name} {value} {ttl}. */
  text: Text;
  /** What the picture for this step must show (a real screenshot). */
  screen: string;
  /** Index into the guide's `sources`: the page this step comes from. */
  source: number;
};
export type Guide = {
  id: string; provider: Text;
  /** False for a guide built by the tool and not yet reviewed. */
  checked: boolean;
  /** The day the sources were read. */
  read: string;
  sources: GuideSource[];
  /** How the provider writes the domain's own name (the root). */
  root: Text;
  steps: GuideStep[];
  /** Name servers (suffixes) for which this guide is the right one. */
  nameServers: string[];
  /** Built by an agent from the provider's help pages and checked by a
   * second (LEDGER 4mb); served in Arabic only once it passed the
   * Arabic gate (LEDGER 4me). */
  built?: true;
  arabicApproved?: boolean;
};
