// Shapes of the rival search. Every outside service sits behind an
// interface with a recorded adapter (tests) and a live one (off).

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
