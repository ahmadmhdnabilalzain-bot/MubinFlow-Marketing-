// What the client's pages are given: plain data, made through the
// services and ports with the signed-in person's seat.
export type PostView = {
  id: string; platform: string; kind: string; words: string;
  media: string[]; dueAt: string; state: string;
  /** Which version this is: one more than the times the client has
   * sent it back. */
  version: number;
  /** What the client said each time, oldest first. */
  returned: { words: string; at: string }[];
  /** The month is not paid: the film, pictures and caption are kept
   * back, and the page says so. */
  hidden?: boolean;
};

export type AskDoc = {
  type: "document"; id: string; artifact: string; name: string;
  version: number; move: string; tier: boolean; period?: string;
  key?: string; date: string; body: Record<string, unknown>;
  why: string;
};

export type AskPiece = {
  type: "piece"; action: string; hash: string; why: string;
  post: PostView;
};

export type AskOther = {
  type: "other"; action: string; hash: string; what: string;
  why: string;
};

export type Ask = AskDoc | AskPiece | AskOther;

/** One target row of an option: the baseline, then 30, 60 and 90 days. */
export type TargetRow = {
  measure: string; platform: string;
  baseline: { value: number } | { noReading: string };
  low: { d30: number; d60: number; d90: number };
  high: { d30: number; d60: number; d90: number };
};

/** The proposal part of a recommendation, as the client reads it. */
export type ProposalView = {
  opportunity: string;
  costingYou: { problem: string; worth: string }[];
  firstDays: { days30: string; days60: string; days90: string };
  options: { tier: string; pitch: string }[];
  needFromYou: string;
  nextStep: { step: string; date: string };
};

/** One kind of content and how many of it a tier buys each week. */
export type Tier = {
  tier: "lean" | "standard" | "ambitious"; monthlyContent: string;
  monthlyBoosting: string; buys?: { kind: string; perWeek: number }[];
  /** The option's total for the month and each category's own total. */
  totalMonthly?: string; pricesToFollow?: true;
  categories?: { presents: string; lengthSeconds?: number;
    monthlyCount: number; total: string }[];
  /** A tier is a plan: the pieces a week for each platform. */
  plan?: { platform?: string; kind: string; perWeek: number }[];
  leavesOut: string[];
  /** What the option aims at, and the measures with no basis yet. */
  targets?: TargetRow[];
  noBasisYet?: { measure: string; platform: string }[];
  leftOut?: { kind: string; why: string }[];
};

export type StepState = {
  business: boolean; files: boolean; platforms: boolean;
  content: boolean; budgets: boolean; people: boolean;
};

export type SetupView = {
  period: string; steps: StepState;
  business: { en: string; ar: string; sector: string; languages: string[];
    where: string; considerArabic: boolean };
  files: { purpose: string; ref: string }[];
  website: string; notes: string;
  links: { platform: string; url: string; found: boolean }[];
  /** What each platform's link stands at, where one was started. */
  connections: { platform: string; state: string; label: string;
    lapsesOn?: string }[];
  content: { mode: "boxes" | "experts" | null; kinds: string[] };
  budgets: { contentCreating: string; boostingAndOthers: string };
  replies: "client" | "agents" | null; silence: number | null;
};
