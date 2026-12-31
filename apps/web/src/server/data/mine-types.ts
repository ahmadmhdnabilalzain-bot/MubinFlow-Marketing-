// What the client's pages are given: plain data, made through the
// services and ports with the signed-in person's seat.
export type PostView = {
  id: string; platform: string; kind: string; words: string;
  media: string[]; dueAt: string; state: string;
  /** Said in place of a date, while the post waits for one. */
  noDate?: string;
  /** Which version this is: one more than the times the client has
   * sent it back. */
  version: number;
  /** What the client said each time, oldest first. */
  returned: { words: string; at: string;
    /** The change was not made; `why` only as written for the client. */
    asItWas?: { why?: string } }[];
  /** Its maker has it back; else our team has it. */
  withMaker?: boolean;
  /** The month is not paid: the film, pictures and caption are kept
   * back, and the page says so. */
  hidden?: boolean;
};

export type AskDoc = {
  type: "document"; id: string; artifact: string; name: string;
  version: number; move: string; period?: string;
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
