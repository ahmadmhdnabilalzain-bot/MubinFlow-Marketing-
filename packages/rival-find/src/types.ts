// Shapes of the rival search. Every outside service sits behind an
// interface with a recorded adapter (tests) and a live one (off).

/** What the search takes; a plain object, not A1's profile type. */
export interface ClientBrief {
  name: string;
  host: string;
  categories: string[];
  productWords: string[];
  country: "AE";
}

export interface SearchHit {
  url: string;
  title: string;
  snippet: string;
}

export interface SearchProvider {
  search(query: string): Promise<SearchHit[]>;
}

/** What a candidate's own site shows, read once. */
export interface SiteFacts {
  url: string;
  name: string;
  text: string;
  links: string[];
  categories: string[];
}

export interface SiteReader {
  read(url: string): Promise<SiteFacts | undefined>;
}

export interface IgProfile {
  handle: string;
  followers?: number;
  /** undefined means the provider did not say: "unknown". */
  verified?: boolean;
  postCount?: number;
}

export interface IgReader {
  profile(handle: string): Promise<IgProfile | undefined>;
  /** Posts made since the date; undefined when not readable. */
  postsSince(handle: string, sinceIso: string):
  Promise<number | undefined>;
}

export type UaeSignal = "phone" | "aed" | "address" | "domain";

export interface Scored {
  host: string;
  name: string;
  url: string;
  niche: number;
  nicheEvidence: string[];
  uaeSignals: UaeSignal[];
  handle?: string;
  followers?: number;
  verified: boolean | "unknown";
  posts90d?: number;
}

export interface Rejected {
  host: string;
  url: string;
  reason: string;
  niche?: number;
  uaeSignals?: UaeSignal[];
}

export interface RivalResult {
  top: Scored[];
  rejected: Rejected[];
  queries: string[];
}

export interface FindOptions {
  search: SearchProvider;
  sites: SiteReader;
  instagram: IgReader;
  now: Date;
  top?: number;
  minNiche?: number;
}
