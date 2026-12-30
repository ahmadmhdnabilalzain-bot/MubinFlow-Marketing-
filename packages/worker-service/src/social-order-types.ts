// The social content order (LEDGER 4re, 4rp, 4rr, 4rs, 4ry): the
// record the job keeps of an order, and the doors it needs of the rest
// of the product. The real doors are made over the flow's own
// functions (the maker, the senior approvals, the zip); tests stand in.
import type { OrderRecord } from "./order-kind";
import type { CaptionRules } from "./social-caption-gate";
import type { Words } from "./social-order-lines";
import type { Best, Mix } from "./social-calendar";
import type { Making } from "./social-window";

import type { HeldRow } from "./types";

export type { Words };

/** The video of a reel or a story (R3): where the film and its
 * contact sheet are, what was measured, or why it was not made. */
export type PieceFilm = { file?: string; contactSheet?: string;
  lengthMs?: number; frames?: number; width?: number; height?: number;
  frameTimesMs?: number[]; error?: string;
  /** A motion reel: what the studio made it of. */
  uses?: Record<string, unknown>;
  /** Parts the film asks for and did not get, and those a manager
   * settled that it goes without. */
  missing?: string[]; without?: string[];
  /** The reel's spoken take, where it asks for one, and its failure. */
  steps?: { dialogue?: { made?: { error?: string } } };
  /** A generated (cinematic) film: how it was made. */
  route?: string;
  /** Held for parts or a take, not failed: no seat judges it. */
  unprepared?: boolean;
  /** Held on a kept file that cannot be read: its rows. */
  rows?: HeldRow[] };

/** What the design step did to a post (cap map group social-static):
 * the family and size, the look on the picture, the overlay layers as
 * placed, the other sizes, the variants with their trait labels, the
 * loop, the trend layout, the winners seed it followed, the character
 * kept across the set; or why it stayed a plain picture. */
export type PieceDesign = { family?: string; shape?: string;
  look?: string | null; overlay?: unknown[]; sizes?: unknown[];
  variants?: unknown[]; loop?: unknown; trend?: string; seed?: number;
  people?: string | boolean; skipped?: string[];
  /** The frames drawn: a design family counts `slides`, a layout
   * `frames`. */
  slides?: number; frames?: number };

/** Words in the order's languages alone (4yz). */
export type Caption = Partial<Words>;

/** A piece that was not made, as the record and the delivery name it. */
export type NotMade = { id: string; part?: string | undefined;
  form: "static" | "carousel" | "motion" | "cinematic"; day: string;
  why: string; reason: string; by: string; at: string };

/** One post as the order carries it, its pictures. */
export type SocialPiece = {
  id: string; kind: "post" | "carousel" | "story" | "reel";
  platform: string; day: string; caption: Caption;
  /** Names of the picture files; the bytes are the door's. */
  files: string[];
  /** True when a labelled stand-in is in place of a made picture. */
  standIn: boolean;
  /** Its stand-in cost nothing: the ask never left. */
  unsent?: boolean | undefined;
  /** A reel or a story only: its film, or why it was not made. */
  film?: PieceFilm;
  /** A post only: the design the step laid, or why it did not. */
  design?: PieceDesign;
  /** The package form the writer made it as (4wm): the film record
   * of a reel does not say whether it was a motion or a cinematic. */
  form?: "static" | "carousel" | "motion" | "cinematic";
  /** Hashtags the copywriter wrote from the pack (4wm). */
  hashtags?: string[];
  /** The hook of the piece (4xa, month plan). */
  hook?: Caption;
  /** Why it went on although a check or a buyer still said no; the
   * lead's report carries it (4zd). */
  left?: string[];
  /** A video only: the writer's script, shown to the client before
   * the video is made (4xa). A static or a carousel has none. */
  script?: Words;
  /** The change the client asked for, and how many were made before:
   * the seat and the writer see it while the piece is made again. */
  request?: string; revised?: number;
  /** Gulf clock time `HH:MM`, and the instants of the post and of
   * its story (4wm, 4sa). `day` is the Gulf date of the post. */
  time?: string; publishAt?: string; storyAt?: string;
  /** Whether the time came from the account's own results or is the
   * starting default, labelled so to the client (4wm). */
  timeSource?: "account-insights" | "default";
};

export const PIECE_STATUSES = ["held", "waiting", "revising",
  "approved"] as const;
export type PieceStatus = (typeof PIECE_STATUSES)[number];
export const PIECE_CHECKS = ["todo", "passed", "returned", "script",
  "unprepared"] as const;

/** A piece and where it stands with the client. */
export type PieceState = SocialPiece & { status: PieceStatus;
  shownAt?: string; stage: "first" | "final"; reminded: boolean;
  /** Silence ran out on its film before our team had looked. */
  lookAwaited?: string;
  /** The window the client was told of this preview (promise.ts). */
  told?: number | null; from?: string | undefined;
  /** The piece as it was before the change now asked for. */
  before?: PieceState;
  /** The change now asked is our team's: its words are ours. */
  ours?: true;
  /** The films of this piece sent back to their maker by our team. */
  teamAsked?: string[];
  /** A change was asked and ended: only the client's yes approves. */
  awaitsYes?: true;
  /** The act that asked for that change. */
  asked?: string;
  approvedBy?: "client" | "silence"; revised: number;
  /** When it was approved, by either. */
  approvedAt?: string;
  /** Times the slot moved because it was not approved in time. */
  moved?: number;
  request?: string;
  /** Where the first set's check stands: not yet judged, passed, or
   * returned by the senior seat (held, with its reasons). A piece is
   * kept as it is made, so a crash and a retry never remake it. */
  check?: (typeof PIECE_CHECKS)[number];
  reasons?: string[]; checkedAt?: string;
  /** The alarms of the talk that holds it, until answered. */
  /** Makes of this piece that bought a picture (three at most). */
  bought?: number | undefined;
  talkHeld?: OrderRecord["held"];
  /** What we answered to the client's comments on this piece (4zh). */
  answers?: Words[];
  /** A video only (4xa): where its script stands. The video is made
   * only once the script is approved, never before. */
  scripting?: ScriptState };

/** A video's script and the client's window on it: open for 2 UAE
 * working days, then approved as written when unanswered. */
export type ScriptState = { text: Words;
  status: "open" | "approved"; openedAt: string; deadline: string;
  by?: "client" | "edited" | "silence"; approvedAt?: string;
  edits: number;
  /** When its video's making last threw: held on our side till made. */
  failed?: string;
  /** Throws of its making, in a row. */
  throws?: number;
  /** The window the client was told for it (promise.ts). */
  told?: number | null; from?: string | undefined;
  /** When words the client has not said yes to were last shown. */
  worded?: string;
  /** Why the last edit was returned, in words, until it is replaced. */
  returned?: string[];
  /** The writer is silent on the check of an edit. */
  quiet?: import("./search-quiet").Quiet;
  /** The video was asked for and kept (one paid making, never two). */
  made?: boolean;
  /** The passed test takes the video was last made again for. */
  resumed?: number;
  /** When the owner was alerted that the video is still not made. */
  alerted?: string };

/** The three ideas of a campaign, and the one chosen (4zh). */
export type Direction = { options: { say: string; why: string }[];
  pick: number; shownAt: string; reminded: boolean; chosen?: string;
  by?: "client" | "own-words" | "silence"; chosenAt?: string;
  /** The window the client was told for it (promise.ts). */
  told?: number | null; from?: string | undefined };

/** A client's comment as filed, in whatever service it was made. */
export type CommentRow = { client: string; id: string; words: string;
  at: string; piece: string; order: string; service: string };

/** What one reading asks of the order: the lines to tell the client,
 * and whether the piece itself is to be changed. */
export type CommentRead = { row: CommentRow; changesPiece: boolean;
  answers: { id: string; vars: Record<string, string> }[] };

export type CommentPort = { file(row: CommentRow): Promise<unknown>;
  readAll(client: string): Promise<CommentRead[]> };

/** What the job remembers of an order. */
/** A made set, or why not; held talks come as their rows. */
export type MadeSet = { ok: true; pieces: SocialPiece[] }
  | { ok: false; message: string; code?: "held"; held?: HeldRow[] };

export type SocialRecord = { step: string; since: string;
  /** The alarms of the talks that hold the make step. */
  talkHeld?: OrderRecord["held"];
  /** The month's making window, and the first day it runs from. */
  making?: Making; firstDay?: string; mix?: Mix;
  /** The account's best hours per platform, when it has insights. */
  best?: Best;
  direction?: Direction;
  /** The campaign ideas could not be made: the order goes on. */
  noDirection?: true;
  /** The script window (4xa): opened once, with the plan. */
  /** The hours a shown piece waits before silence approves it, as of
   * the last tick; null when nothing is approved without an answer. */
  answerHours?: number | null;
  /** The choice as last seen, and the notices of a change so far. */
  promise?: { hours: number | null; n: number };
  scripts?: { openedAt: string; deadline: string; closedTold?: string;
    /** Notes of scripts closed by silence, so far. */
    batches?: number;
    /** The earliest day a video may be placed (4xa). */
    videoFrom: string };
  /** When the client was asked who buys (4zd). */
  buyerAsked?: string;
  closed?: boolean; made?: boolean; delivered?: boolean; done?: boolean;
  /** Pieces a manager closed off unmade, and the row of an order that
   * waits undelivered with no other. */
  notMade?: NotMade[]; stuck?: OrderRecord["held"];
  /** When the last post was approved, by the client or by silence. */
  allApprovedAt?: string;
  pieces: PieceState[] };

/** What the order stands on, read from the flow's own records. */
export type SocialFacts = {
  /** The brief was read back and the client confirmed it. */
  briefConfirmed: boolean;
  /** The verified payment event came (never typed by a person). */
  paid: boolean;
  /** Our own order (the agency is the client): no payment is taken, so
   * none is waited for (4re). Set only by the own-order intake. */
  ownOrder?: boolean;
  /** A person must release this client's public pieces. */
  regulated: boolean;
  /** Pieces in the package. */
  count: number; business: string;
  /** The first publishing day the client chose (4wm), Gulf date. */
  firstDay?: string;
  /** The owner's test order (4wr): one piece at a time. */
  oneByOne?: boolean;
  /** The client is known to be away: nothing waits on an answer. */
  away?: boolean;
  /** When the verified payment arrived. */
  paidAt?: string;
  /** The package's per-month mix; an even share when not given. */
  perPeriod?: Partial<Mix>;
};

/** An act of the client on a piece, written by the app. */
export type ClientAct = { id: string; piece: string; at: string } & (
  | { kind: "approve" } | { kind: "comment"; text: string }
  | { kind: "script-approve" } | { kind: "script-edit"; text: string }
  | { kind: "direction"; text: string });

/** The seat's answer: passed (with the piece as it was made good, when
 * the seat had it fixed on the way), or returned with reasons. */
export type SeniorAnswer = { ok: true; piece?: SocialPiece }
  | { ok: false; reasons: string[];
    /** Held on a talk: nothing is to be made again. */
    held?: boolean; rows?: HeldRow[] };

/** A file the client attached to the order: what was kept of it. */
export type SocialAttached = { id: string; kind: "glb" | "lottie" | "rive"
  | "clip"; name: string; bytes: number; sha256: string;
  facts: Record<string, unknown>;
  rights: { licence: string; holder: string } };

export interface SocialOrderPorts {
  orders(client: string): Promise<string[]>;
  /** The order form's door for a client's own file (a 3D model, a
   * Lottie, a Rive file, a clip of their film): read by its bytes,
   * refused in words, else kept with the order and named by an id the
   * writer's reels use. Absent where the host keeps no files. */
  attachFile?(client: string, order: string, file: { name: string;
    bytes: Uint8Array;
    /** What a photograph shows; a person's needs their consent. */
    of?: "product" | "place" | "person";
    consent?: { name: string; bytes: Uint8Array } }): Promise<
  | { ok: true; file: SocialAttached }
  | { ok: false; reasons: string[] }>;
  facts(client: string, order: string): Promise<SocialFacts>;
  /** The parts of who buys that nobody has said yet. */
  buyerGaps?(client: string, order: string): Promise<string[]>;
  /** Writes the first set: all text in both languages, the pictures. */
  makeSet(client: string, order: string, count: number, at: string,
    firstDay?: string, mix?: Mix):
  Promise<MadeSet>;
  /** The month plan of the script-first flow (4xa): every piece with
   * its hook, caption and hashtags; statics and carousels made whole;
   * a video as its script only, no picture or film. When the door is
   * there, `makeSet` is not used. */
  makePlan?(client: string, order: string, count: number, at: string,
    firstDay?: string, mix?: Mix): Promise<MadeSet>;
  /** Makes piece `n` (from 0) alone, fed by the comments so far
   * (4wr); a one-at-a-time order waits without it. */
  makeNext?(client: string, order: string, n: number, at: string,
    comments: string[], month: { count: number; firstDay?: string;
      mix?: Partial<Mix> | undefined }):
  Promise<{ ok: true; piece: SocialPiece }
  | { ok: false; message: string; code?: "held"; held?: HeldRow[] }>;
  /** Makes a video from its approved script, and only then (4xa). */
  makeVideo?(client: string, order: string, p: SocialPiece,
    script: Words): Promise<SocialPiece | { held: HeldRow[] }>;
  /** How many test takes of the piece's film are judged once its last
   * has passed, else 0: a film held for its take is then made. */
  filmPassed?(client: string, order: string, p: SocialPiece):
    Promise<number>;
  /** The writer's own checks on a script the client edited, before it
   * is approved; no unchecked client text reaches a prompt (4xa). */
  /** The SHA-256 of a file of the order, by name; the films door. */
  fileSha?(client: string, order: string, name: string):
  Promise<string | undefined>;
  checkScript?(client: string, order: string, p: SocialPiece,
    text: string): Promise<{ ok: true; script: Words }
    | { ok: false; reasons: string[] }>;
  /** What a caption is checked against before the seat reads it. */
  captionRules?(client: string, order: string):
  Promise<CaptionRules | undefined>;
  /** The senior seat's decision on a piece before the client sees it. */
  senior(client: string, order: string, p: SocialPiece,
    /** True where a person has stopped the piece: asked right before
     * anything is paid for it. */
    stopped?: () => Promise<boolean>):
  Promise<SeniorAnswer>;
  /** The words that answered a held row's alarm, taken to its talk. */
  release?(client: string, order: string,
    said: { matter: string; words: string; by: string;
      clock?: boolean }): Promise<void>;
  /** The order is delivered: what still waits on it is let go. */
  over?(client: string, order: string): Promise<void>;
  /** Makes the piece again with the seat's reasons. */
  repair(client: string, order: string, p: SocialPiece,
    reasons: string[]): Promise<SocialPiece>;
  /** The revision the client asked for (one round, 5ba). */
  revise(client: string, order: string, p: SocialPiece, request: string):
  Promise<SocialPiece & {
    /** A video whose words or scenes changed: not rendered; the client
     * approves this script first. */
    rescript?: { en: string; ar: string };
  } | { held: HeldRow[] }>;
  /** Reads and keeps the client's comments (4zh). */
  comments?: CommentPort;
  /** Three campaign ideas in plain words (4zh); without it the order
   * makes its pieces straight away. */
  directions?(client: string, order: string): Promise<{
    options: Direction["options"]; pick: number }>;
  /** The account's best hours per platform from its own insights, or
   * none (the starting hours stay, labelled as such). */
  bestHours?(client: string, order: string): Promise<Best | undefined>;
  /** The client's acts not yet taken in. */
  acts(client: string, order: string): Promise<ClientAct[]>;
  settle(client: string, order: string, act: string): Promise<void>;
  /** Builds and keeps the package: zip, guide, hash. */
  /** A piece held for a missing part, made again as written: no writer
   * is asked and nothing already paid for is bought again. */
  remake?(client: string, order: string, piece: SocialPiece):
    Promise<SocialPiece>;
  /** What the paid door holds for a film: was its own row answered,
   * free what is held for one more take, or drop its rows. */
  parts?(client: string, order: string, piece: string,
    how: "released?" | "free" | "drop" | "covered",
    answer?: string): Promise<boolean>;
  deliver(client: string, order: string, pieces: SocialPiece[],
    at: string, notMade?: NotMade[]): Promise<{ ok: true; ref: string;
    sha256: string; bytes?: number }
    | { ok: false; message: string }>;
}
