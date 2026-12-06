// The shapes of the field library. No business is named in this package.

export type PlaybookId =
  | "automotive" | "b2b-professional-services" | "beauty-spa-fitness"
  | "education-training" | "events-entertainment" | "financial-services"
  | "food-and-delivery" | "healthcare-aesthetics" | "home-services"
  | "hospitality-tourism" | "real-estate" | "retail-and-online-stores";

export type CityId =
  | "abu-dhabi" | "al-ain" | "dubai" | "sharjah" | "ajman"
  | "ras-al-khaimah" | "fujairah" | "umm-al-quwain";

export interface City {
  id: string;
  en: string;
  ar: string;
  /** Licensing authority of the mainland, as the playbooks name it. */
  authority: "DET" | "ADDED" | "other";
  /** Districts that behave as markets of their own, with the source. */
  districts: { en: string; source: string }[];
}

/** Who watches the advertising of a field. States no rule. */
export interface Watch { who: string }

export interface Leaf {
  id: string;
  group: string;
  en: string;
  ar: string;
  /** Words a licence's activity text may carry (lower case). */
  activities: string[];
  /** The map category (a Places type) that finds it. */
  mapCategory: string;
  playbook: PlaybookId;
  watched: Watch | null;
  /** Where the activity words were read: "not found" if not read. */
  activitySource: string;
}

export interface Place {
  /** The source's own id for the place. */
  id: string;
  name: string;
  chain: boolean;
  /** False when the source shows it closed. */
  operating: boolean;
  rating: number;
  /** Null where the page read did not show the count. */
  reviews: number | null;
  /** Sources that list it (maps, search, register). */
  seenIn: string[];
  licenceChecked: boolean;
  followers: number | null;
  query: string;
  readOn: string;
}

export interface Candidates { places: Place[]; note: string }

/** One adapter. The "off" form returns nothing and says so. */
export interface Source {
  kind: "maps" | "search" | "register";
  gather(leaf: Leaf, city: City, today: string): Promise<Candidates>;
}

export interface Scored {
  place: Place;
  score: number;
  signals: { adjusted: number; standing: number; following: number };
}

export interface Evidence { kind: string; value: string; readOn: string }

export interface Leader {
  rank: number;
  placeId: string;
  name: string;
  chain: boolean;
  score: number;
  evidence: Evidence[];
  study: Study | null;
}

/** An observation: where it was seen and when. Nothing about results. */
export interface Seen { text: string; where: string; on: string }

export interface Study {
  positioning: Seen | null;
  offers: Seen[];
  content: { kind: string; rhythm: string; where: string; on: string }[];
  hooks: Seen[];
  doesWell: Seen[];
  doesNot: Seen[];
}

export interface FieldStudy {
  allDo: string[];
  noneDo: string[];
  betterQuestions: string[];
}

export interface FieldRecord {
  leafId: string;
  cityId: string;
  label: "leaders on these signals";
  readOn: string;
  readAgainBy: string;
  leaders: Leader[];
  independents: number;
  chains: number;
  /** Best single shops outside the five, when the five are mostly
   * chains. */
  independentsBeside: Leader[];
  short: boolean;
  shortNote: string;
  field: FieldStudy | null;
  sourceNotes: string[];
}

/** Reads a leader's own public pages. The "off" form returns null. */
export interface StudyReader {
  read(place: Place, leaf: Leaf, city: City, today: string):
    Promise<Study | null>;
}
