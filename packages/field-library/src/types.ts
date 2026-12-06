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
  /** Forms this kind of business takes. */
  forms: Form[];
  /** Nearest kinds, nearest first, for when fewer than five exist. */
  siblings: string[];
  /** Price bands in AED for value, mid, premium (top of each), if
   * a public source gives them; absent where not read. */
  bands?: [number, number, number];
}

export type Grade = "luxury" | "premium" | "mid" | "value";
export type Form = "dine-in" | "delivery-first" | "clinic" | "hospital"
  | "showroom" | "online" | "venue" | "studio" | "office" | "field-team";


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
  /** Address or district, as the source shows it. */
  address?: string | null;
  /** A map's price level, 1 (inexpensive) to 4 (very expensive). */
  priceLevel?: number | null;
  /** A published price (menu or list) in AED, typical for the kind. */
  publishedPrice?: number | null;
  /** An official star classification (hotels). */
  stars?: number | null;
  form?: Form | null;
  /** The kind it was gathered under (set when gathering). */
  leafId?: string;
  /** Set by a source whose terms let only the identifier and the day
   * it was read be kept: nothing else of the place goes in a record. */
  keep?: "id-only";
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
  /** From its own pages (with that source in `study.name`), or null
   * where the only source was a maps source whose terms keep the
   * identifier alone. */
  name: string | null;
  chain: boolean;
  /** Null for a place whose source keeps its identifier alone: the
   * score is made from a rating that may not be kept. */
  score: number | null;
  /** "id-only" where the maps source's terms let only the identifier
   * and the day be kept; the rest of the leader is then from its own
   * pages and public accounts. */
  keptFrom: "all" | "id-only";
  evidence: Evidence[];
  /** How near its kind: "same kind and grade" first. */
  tier: string;
  grade: Grade | "not known";
  gradeBasis: string;
  study: Study | null;
}

/** An observation: where it was seen and when. Nothing about results. */
export interface Seen { text: string; where: string; on: string }

export interface Study {
  /** The business's name and address as its own pages show them, with
   * where and when. The only source of either for a place whose maps
   * source keeps the identifier alone. */
  name?: Seen | null;
  address?: Seen | null;
  positioning: Seen | null;
  offers: Seen[];
  content: { kind: string; rhythm: string; where: string; on: string }[];
  hooks: Seen[];
}

export interface FieldStudy {
  allDo: string[];
  noneDo: string[];
  betterQuestions: string[];
}

export interface Widening { step: string; added: number }

/** The five (or fewer) of one kind at one grade in one city. */
export interface GradeBlock {
  grade: Grade | "not known";
  leaders: Leader[];
  independents: number;
  chains: number;
  /** Best single shops outside the five, when mostly chains. */
  independentsBeside: Leader[];
  short: boolean;
  shortNote: string;
  /** Empty when the five are all of the same kind and grade. */
  widened: Widening[];
  field: FieldStudy | null;
}

export interface FieldRecord {
  leafId: string;
  cityId: string;
  /** "leaders on these signals, as read on D; to be read again by D" */
  label: string;
  readOn: string;
  readAgainBy: string;
  grades: GradeBlock[];
  sourceNotes: string[];
}

/** Reads a leader's own public pages. The "off" form returns null. */
export interface StudyReader {
  read(place: Place, leaf: Leaf, city: City, today: string):
    Promise<Study | null>;
}
