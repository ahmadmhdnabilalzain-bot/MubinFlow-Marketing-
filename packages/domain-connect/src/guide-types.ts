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
  /** The picture to show, when it is not the one named by the step id
   * (LEDGER 4nf): a masked screen and the red box on it. */
  pic?: { screen: string; mark?: string };
  /** Used instead of `text` for the record named "@" (the root). */
  rootText?: Text;
  /** A repeated step that is skipped for the first record. */
  after?: true;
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
  /** The label of the box that takes the record's value, per type
   * (placeholder {field}); "Value" where the guide gives none. */
  fields?: Record<GuideRecord["type"], Text>;
  steps: GuideStep[];
  /** Name servers (suffixes) for which this guide is the right one. */
  nameServers: string[];
  /** Built by an agent from the provider's help pages and checked by a
   * second (LEDGER 4mb); served in Arabic only once it passed the
   * Arabic gate (LEDGER 4me). */
  built?: true;
  arabicApproved?: boolean;
};
