// The home screen's contract in code: everything the view is given. The
// loader (app/client/page.tsx) fills it; the view (view.tsx) shows it.
import type { Line, Pic } from "../parts";

export type HomeStage = "received" | "in-progress" | "delivered"
  | "closed";
export type HomeState = "awaiting-payment" | "payment-failed" | "paid";

export type HomeOrder = { tier: string; period: string;
  stage: HomeStage; state: HomeState; job: string | null };

export type NextKind = "pay" | "pay-failed" | "docs" | "waiting"
  | "questions" | "clear";
/** The one thing the client should do now; `href` is null when there
 * is nothing to do. */
export type HomeNext = { kind: NextKind; title: Line; lead: Line;
  action: { label: Line; href: string } | null };

export type HomeFigure = { key: string; name: Line; platform: Line;
  standing: "ahead" | "on-the-path" | "behind" | "not-read";
  standingWord: Line; value: string | null; path: string | null };

export type HomeStep = { id: string; words: Line; current: boolean };
export type HomeDone = { id: string; words: Line; name: string | null;
  times: string[]; href: string | null };
export type HomeTimeline = { key: string; title: Line;
  next: HomeStep[]; done: HomeDone[]; empty: Line | null };

export type HomeWords = {
  hello: Line; title: Line; lead: Line; orderTitle: Line;
  stages: Record<HomeStage, Line>; states: Record<HomeState, Line>;
  openJob: Line; noOrderTitle: Line; noOrderLead: Line;
  noOrderAction: Line; places: Line; waiting: Line; questions: Line;
  setup: Line; figures: Line; figuresPeriod: Line; figuresTarget: Line;
  adsFigures: Line; plan: Line; orders: Line; timelineNext: Line;
  timelineDone: Line; now: Line; open: Line; showAll: Line;
};

export type HomeProps = {
  words: HomeWords; order: HomeOrder | null; next: HomeNext;
  counts: { waiting: number; questions: number; setupDone: number;
    setupOf: number };
  /** The same counts written in the reader's form. */
  shown: { waiting: string; questions: string; setup: string };
  figures: HomeFigure[]; adsShown: boolean; pay: boolean;
  links: { job: string | null; newOrder: string; waiting: string;
    chat: string; setup: string; figures: string; adsFigures: string;
    plan: string; orders: string };
  picture: Pic | null; timelines: HomeTimeline[];
  timelineError: { code: string; message: string } | null;
};
