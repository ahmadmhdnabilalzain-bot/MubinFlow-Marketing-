// What the service is built over: the host (ports, a way to walk one
// client) and the records it keeps. The pilot's host is one form of it.
import type {
  MarketingPorts, MarketingRunCapability, MarketingWalk,
} from "@payroll/marketing/marketing";

/** The ports the service reads and writes through. */
export type ServicePorts = Pick<MarketingPorts,
  "store" | "clock" | "audit" | "notify" | "connector">;

/** What one walk of a client is told. */
export type WalkRequest = {
  client: string; period: string; owner: string;
  /** Most steps side by side in this walk. */
  parallel: number;
  /** Most agent runs in this walk. */
  maxRuns: number;
  periodRuns?: number;
  /** Asked before a step that spends; an unpaid period holds it. A host
   * hands it to the orchestrator as `maySpend`. */
  maySpend?: (client: string, period: string) =>
    Promise<{ ok: true } | { ok: false; reason: string }>;
};

/** Where the service gets its work done. */
/** Why a film cannot be posted on a platform, by the export's own checks
 * of the finished file; null when it can. */
export type FilmCheck = (client: string, file: string, platform: string,
  kind: string) => Promise<string | null>;

export interface ServiceHost {
  /** Absent: no checker here (a stand-in host). */
  filmCheck?: FilmCheck;
  /** The clock's pass over one client's due talks (the host's own). */
  wakeTalks?(client: string, clientAt?: string): Promise<void>;
  ports: ServicePorts;
  /** The capability that takes a run lease and nothing else. */
  run: MarketingRunCapability;
  /** Walks one client with the orchestrator; a client another process
   * holds answers `skipped`. */
  walk(r: WalkRequest): Promise<
    { ok: true; walk: MarketingWalk } | { ok: false; message: string }>;
  /** Takes what a client approved and a talk held, once it lets go;
   * answers what was taken. Absent: the host takes no money. */
  payHeld?(client: string): Promise<string[]>;
  /** Keeps what the runs placed earlier made, once they have ended;
   * absent when walks wait for their runs. */
  collect?(client: string, period: string): Promise<void>;
  /** The clients whose agent runs are still in the queue, which a tick
   * leaves alone until they end; absent when the host cannot say. */
  busy?(): Promise<string[]>;
  /** A step holds the client's order file now: the walk takes the client
   * up at a later tick, and never waits for it. */
  fileBusy?(client: string): Promise<boolean>;
  /** A finishing job of this piece's key is queued or running for the
   * order: its post is not yet told as having no file. */
  finishing?(client: string, key: string,
    jobNumber: string | undefined): Promise<boolean>;
  /** Told each turn whether a client's work could be read: why not,
   * or null. A client never read is never walked, so it is alerted. */
  unreadable?(client: string, why: string | null): Promise<void>;
  /** Puts a row nobody answered in time before the team, once for `id`. */
  overdue?(client: string, id: string, message: string): Promise<void>;
  /** The set-up is neither missing nor lost: its row is over. */
  setUp?(client: string): Promise<void>;
  /** Runs what the action worker has due, for every client; absent
   * when the host has no worker. */
  runDue?(): Promise<
    { ok: true; ran: number } | { ok: false; message: string }>;
}

/** The result of a job that came by the clock. */
export type JobResult =
  /** `unread`: the run ended well and the figures were not had. */
  | { ok: true; note?: string; unread?: string }
  | { ok: false; code: "not-connected" | "failed"; message: string;
    /** A reading's own code where the platform gave none. */
    why?: string;
    /** A fault sent back to its maker still stands. */
    unmended?: true }
  /** A seat gave no answer: no try is counted, and the step is run again
   * by the order's clock for as long as the order is open. */
  | { ok: false; code: "no-answer"; message: string }
  /** Key or credit refused: the team's item at once, no try counted. */
  | { ok: false; code: "account"; message: string }
  /** The run ended held: it is not tried again until answered. */
  | { ok: false; code: "held"; message: string; held: HeldRow[] };

/** One open held row of a tool's run (tools/lib/held-row.mjs). */
export type HeldRow = { order: string | null; matter: string; why: string;
  at: string; clock?: boolean;
  /** A talk's own row names its talk; `makes` and `gone` rows buy. */
  talk?: string; makes?: string; gone?: string[];
  /** How often its matter went up past a silent manager. */
  handUp?: number;
  /** Where not the account manager: a manager with nobody above. */
  to: "operations-manager" | "account-manager";
  /** What the row said before it changed: a changed row is news. */
  history?: { why: string; at: string }[] };

/** What the clock's jobs need of the rest of the product. Each is a
 * small door: the store of daily figures and the readers of platform
 * figures are other units, and join here. */
export interface JobPorts {
  /** The linked platforms of a client, by id. */
  platforms(client: string): Promise<string[]>;
  /** Reads one platform's figures for a Gulf day (yesterday). */
  readDay(client: string, platform: string, day: string):
  Promise<JobResult>;
  /** Public posts that went out at or before `before`, with the
   * platform and the instant each went out. */
  posts(client: string, before: string): Promise<
    { post: string; platform: string; publishedAt: string }[]>;
  /** Reads a post's figures at a mark (1h, 24h, 72h, 7d; 72h when
   * none is named), each ready that many hours after it went out. */
  readPost(client: string, post: string, mark?: "1h" | "24h" | "72h"
    | "7d"): Promise<JobResult>;
  /** The corrective steps due for a client on a Gulf day (the pacing
   * watch); absent: none is watched. */
  pacing?(client: string, today: string):
  Promise<{ records: import("@payroll/engine/marketing")
    .PeriodPacingRecord[]; channels: import("@payroll/engine/marketing")
    .ChannelFigures[] }>;
  /** Starts the weekly trend watch of a client. */
  startTrendWatch(client: string, week: string): Promise<JobResult>;
  /** Refreshes the study of the rivals for a quarter. */
  refreshRivals(client: string, quarter: string): Promise<JobResult>;
  /** Moves an approved month's working files to storage (disk-clean.ts
   * `diskCleanJob`); absent: the job reports "not connected". */
  cleanDisk?(client: string, slot: string): Promise<JobResult>;
  /** Names the voices a client's orders hold that are about to go
   * (tools/lib/voice-watch.mjs); absent: the job is off. */
  watchVoices?(client: string, week: string): Promise<JobResult>;
  /** One more try of a job that gave up, by another route; null when
   * the job has none. Absent: no job has one. */
  alternativeRoute?(client: string, job: string, slot: string):
  Promise<JobResult | null>;
  /** The operations mail: a record of a stop, never a question that
   * holds an order; absent: the stop is only recorded. */
  /** Reads the client's comments where no social order is joined. */
  comments?: import("./social-order-types").SocialOrderPorts["comments"];
  /** What the client has said so far, as one short mark: it changes
   * when they answer. Absent: only new code counts as a change. */
  clientAnswered?(client: string): Promise<string>;
  tellOperations?(a: { id: string; subject: string; text: string }):
  Promise<void>;
  /** The website orders of a client; absent: none are run. */
  websiteOrders?: WebsiteOrderPorts;
  /** The logo orders of a client (logo-ports.ts); absent: none. */
  logoOrders?: WebsiteOrderPorts & {
    /** Why this host cannot take the order's next step at all. */
    stuck?(client: string, order: string): Promise<string | null> };
  /** The logo order's events, for the client's own steps (mails,
   * reminder, silence, delivery); absent: none are told. */
  logoClient?: { events: import("./logo-ports").LogoEvents };
  /** The search orders' adapters and approval rules; absent: none run. */
  searchOrders?: import("./search-jobs").SearchJobPorts;
  /** The social content orders of a client; absent: none are run. */
  socialOrders?: import("./social-order-types").SocialOrderPorts;
  /** The scheduling and campaigns orders of a client (LEDGER 5di);
   * absent: none are run. */
  scheduleOrders?: import("./schedule-order").SchedulePorts;
  /** The account's best hours, read daily from Zernio (LEDGER 4wm);
   * absent: the calendar keeps its starting hours. */
  insightsSync?: import("./social-insights").InsightsPorts;
  /** The ads management orders (LEDGER 4un): the machine, the daily
   * run and the month's report read these doors; absent: none run. */
  adsOrders?: import("./ads-ports").AdsPorts;
  /** The ads order's weekly listening digest door (collector, setup,
   * labeller); absent: no digest. */
  adsListen?: import("./ads-listen").ListenDeps;
  /** The ads order's catalogue ads doors (shop feed, platform door);
   * absent: none. */
  adsCommerce?: Omit<import("./ads-commerce").CommerceDeps, "ports">;
  /** The ads order's comment crisis watch doors; absent: none. */
  adsCrisis?: import("./ads-crisis").CrisisDeps;
}

/** Where a website order stands, as the order's own records say. */
export type OrderState = {
  /** The step the order is at (the flow's own name for it). */
  step: string;
  /** Steps still to come before the next one the client must take, in
   * order (the lifecycle's order); absent: the step alone. */
  ahead?: string[];
  /** The order is finished. */
  done?: boolean;
  /** Fixed lines the client is owed, told on every pass until written. */
  owed?: { key: string; line: "asItWas" | "askInChat" }[];
  /** The order waits for this time, not for the client (the five
   * minutes in which a pick may be changed, LEDGER 4rn). */
  until?: string;
  /** The made step that waits for its judge (`ready-to-judge`), and
   * which picture of it this is (2: remade once). */
  of?: string;
  round?: number;
  /** The site documents due for the client's one approval, as
   * `artifact=version,...`. */
  documents?: string;
};

/** The website flow's functions, as the job needs them. The real one
 * is made over the flow's own functions (tools/lib); tests stand in. */
export interface WebsiteOrderPorts {
  /** The creative director's judge of a made picture step (4kp);
   * absent: such a step waits until one is connected. */
  judge?(client: string, order: string, step: string):
  Promise<JobResult>;
  orders(client: string): Promise<string[]>;
  state(client: string, order: string): Promise<OrderState>;
  /** Asks the spend rule before a paid step; a refusal holds it. */
  maySpend(client: string, order: string, step: string):
  Promise<{ ok: true } | { ok: false; reason: string }>;
  /** The answer to the alarm of one held row: that matter's talk starts
   * again with these words. Absent: the order keeps none. */
  release?(client: string, order: string,
    said: { matter: string; words: string; by: string;
      clock?: boolean; goOn?: boolean; goOns?: number; stop?: boolean;
      settled?: boolean }): Promise<void>;
  /** Runs the step through the flow's function and records it. */
  run(client: string, order: string, step: string, at: string):
  Promise<JobResult>;
}
