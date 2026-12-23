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

/** A message to the client's customers, held for their word. */
export type AskSend = {
  type: "send"; action: string; hash: string; why: string;
  channel: "email" | "whatsapp"; subject?: string; words: string;
  people: number;
  /** Why it did not go, once released: nothing left to press. */
  failed?: string;
};

export type Ask = AskDoc | AskPiece | AskOther | AskSend;

/** One kind of content and how many of it a tier buys each week. */
export type Tier = {
  tier: "lean" | "standard" | "ambitious"; contentForPeriod: string;
  boostingForPeriod: string; buys?: { kind: string; perWeek: number }[];
  /** A tier is a plan: the pieces a week for each platform. */
  plan?: { kind: string; perWeek: number }[];
  leavesOut: string[];
};

export type StepState = {
  business: boolean; files: boolean; platforms: boolean;
  content: boolean; budgets: boolean; people: boolean;
};

export type SetupView = {
  period: string; steps: StepState;
  business: { en: string; ar: string; sector: string; languages: string[];
    where: string };
  files: { purpose: string; ref: string }[];
  website: string; notes: string;
  links: { platform: string; url: string; found: boolean }[];
  /** What each platform's link stands at, where one was started. */
  connections: { platform: string; state: string; label: string;
    lapsesOn?: string }[];
  content: { mode: "boxes" | "experts" | null; kinds: string[] };
  budgets: { contentCreating: string; boostingAndOthers: string };
  /** The period the budget is for, when the client has one; else the
   * form asks for it, starting from today (UAE date). */
  fixed: { start: string; days: number } | null; today: string;
  replies: "client" | "agents" | null; silence: number | null;
  /** The five choices and the Arabic box, as saved (`LEDGER.md` 4br). */
  choices: Partial<Record<"offers" | "leads" | "focus" | "messages"
    | "comments", string>> & { considerArabic: boolean };
};
