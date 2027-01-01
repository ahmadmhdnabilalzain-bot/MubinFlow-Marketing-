// The shapes of the intake chat: what the agent and the reviewer are
// given and what they give back, and what the service is built from.
// Split out of `intake-chat.ts` with no change; that file still exports
// every name.
import type { MarketingRecordLine } from "./intake-verdict";
import type { MarketingSecondSeat } from "./consent-said";
import type { MarketingClosingAnswer, MarketingClosingLine }
  from "./intake-chat-read";
import type {
  MarketingBrowser, MarketingBrowserConfig,
} from "./intake-chat-browse";
import type { MarketingIntakeRuler } from "./talks-n";
import type { MarketingChatColleague } from "./intake-chat-colleague";
import type {
  MarketingIntakeChatState, MarketingIntakeService, MarketingNeed,
  MarketingUploadLook,
} from "@payroll/contract";
import type { MarketingPorts } from "../ports";
import type { MarketingDossierPort } from "./intake-chat-profile";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import type { MarketingTurnFile } from "./intake-chat-facts";
import type {
  MarketingSocialGuide, MarketingSocialPort, MarketingSocialTurn,
} from "./intake-chat-social";
import type { MarketingFormGuide, MarketingFormPort }
  from "./intake-chat-order-form";
import type { MarketingPositioningResearcher }
  from "./intake-chat-positioning";
import type { MarketingIntakeReader } from "./intake-types";
import type { MarketingIntakeRelease } from "./intake-release";
import type { SurveyOptions } from "./survey";
import type { MarketingWatch } from "./intake-chat-watch";

/** An agent's eyes on one picture. */
export type MarketingIntakeLooker = (i: { client: string;
  service?: string | undefined; bytes: Uint8Array;
  extension: string; name: string; needs: MarketingNeed[] }) =>
  Promise<MarketingUploadLook>;

/** What the agent is given at each turn. */
export type MarketingIntakeAgentInput = {
  /** Pictures of theirs: `consent` speaks of every one. */
  pictures?: string[] | undefined;
  state: MarketingIntakeChatState;
  /** Required answers still to be given. */
  floorMissing: string[];
  /** Answers already known (sign-up, the site study): ask the client
   * only to confirm or correct them, in one short line. */
  prefilled: { field: string; value: string; source: string }[];
  /** The account manager's seat is taking this reply over. */
  takenOver?: boolean;
  /** Everything that still stops the hand-over, in words. */
  open: string[];
  /** The sectors we hold, for the agent to resolve the client's words
   * to one. Never shown to the client (LEDGER 4pi). */
  sectors: readonly string[];
  /** Facts of the client's site from the survey (upgrade only). */
  /** Why the client's site could not be surveyed, if it could not. */
  siteUnread?: string;
  /** Whether the survey found a logo on the site. */
  siteLogo?: "yes" | "no" | "unknown";
  /** The files of this turn, exactly as the record holds them (LEDGER
   * 4pt, am-1): the reply is checked against them. */
  turnFiles: MarketingTurnFile[];
  /** Why the agent's last try was refused, or the reviewer's gaps. */
  notice?: string;
  /** What the research read, each with the source to cite (4ze). */
  research?: { kind: string; say: string; source: string }[];
  /** The positioning as it stands. */
  positioning?: MarketingIntakeChatState["positioning"];
  /** The social order's own topics (SOC-03); absent for others. */
  social?: MarketingSocialGuide;
  /** The order's form, for services that have one. */
  orderForm?: MarketingFormGuide;
  /** What the client's profile holds (4zq): never asked again. */
  profile?: string;
  /** The order of work for this client (LEDGER 4lu). */
  orderOfWork?: string;
  /** What it asked colleagues about this order (5dp). */
  colleagues?: MarketingChatColleague[];
  /** The agent's own browser over public pages (5dq). */
  browse?: MarketingBrowser;
};

/** The agent that holds the chat: the talk so far in, a turn out. */
export type MarketingIntakeAgent = (i: MarketingIntakeAgentInput) =>
  Promise<MarketingIntakeAgentTurn & { social?: MarketingSocialTurn }>;

/** What the reviewer reads: the draft brief and nothing of the talk. */
export type MarketingIntakeReviewerInput = {
  service: MarketingIntakeService;
  scenario: "upgrade" | "new"; floor: Record<string, string>;
  brief: Record<string, string>; study: MarketingIntakeChatState["study"];
  uploads: { name: string; summary: string }[];
  benchmarks: MarketingIntakeChatState["benchmarks"];
  assetsMissing: MarketingIntakeChatState["assetsMissing"];
  deliverables: string[];
  needs?: MarketingNeed[];
  materials?: MarketingIntakeChatState["materials"];
  positioning?: MarketingIntakeChatState["positioning"];
  /** The points this reviewer raised before: settled or open now? */
  open?: string[];
  /** The closing read: each line to say whole or not. */
  lines?: MarketingClosingLine[];
  /** All the client said and our team ruled, oldest first. */
  record?: MarketingRecordLine[];
};
/** "Enough to write concepts and build: yes or no, and the gaps." */
export type MarketingIntakeVerdict = { enough: boolean; gaps: string[];
  /** One sentence in the reviewer's words on this verdict: asked for
   * again where its earlier points are open and it gave none. */
  words?: string | undefined;
  /** Nice to have; never blocks. */ later?: string[] | undefined;
  /** One answer for each of `lines`. */
  lines?: MarketingClosingAnswer[] | undefined };
export type MarketingIntakeReviewer =
  (i: MarketingIntakeReviewerInput) => Promise<MarketingIntakeVerdict>;

export type MarketingTurnStep = "studying" | "reading-site"
  | "reading-files" | "researching" | "checking-brief";

export type ChatPorts = Pick<MarketingPorts, "store" | "files"
  | "clock" | "site" | "publicFigures">;
export type MarketingIntakeChatDeps = { ports: ChatPorts;
  agent: MarketingIntakeAgent; reviewer: MarketingIntakeReviewer;
  /** Rules a brief talk that goes up, and each side says it has the
   * ruling; without it the talk stays open and holds. */
  ruler?: MarketingIntakeRuler;
  /** Reads an uploaded file to text (the intake reader). */
  reader?: MarketingIntakeReader; survey?: SurveyOptions;
  /** A picture file's main colours, by code; [] when unreadable. */
  colours?: (bytes: Uint8Array, extension: string) => Promise<string[]>;
  /** How long one file may take to read (MARKETING_READ_LIMIT_MS). */
  readLimitMs?: number;
  /** Makes the agent's looks into pictures it can be shown. */
  pictures?: MarketingBrowserConfig["pictures"];
  /** The company's Google listing, where a host has it connected. */
  listing?: MarketingBrowserConfig["listing"];
  /** A web search by public name, trade and place, where connected. */
  search?: MarketingBrowserConfig["search"];
  /** Looks at a picture the client hands over (runnerIntakeLooker). */
  looker?: MarketingIntakeLooker;
  /** Reads the client's words alone, for consent. */
  second?: MarketingSecondSeat | undefined;
  /** The social form record's answers; organic-social is gated by the
   * social topics only when it is given (the host wiring passes it). */
  social?: MarketingSocialPort;
  /** The order forms the chat fills and files. */
  forms?: MarketingFormPort;
  /** What the client typed into the order's own forms, as sentences: a
   * sum found there is the client's (5ca). */
  form?: ((client: string, order: string) => Promise<string[]>) | undefined;
  /** Reads the client's pages and the market before the brief is
   * written (4ze); without it the chat writes from the client alone. */
  research?: MarketingPositioningResearcher;
  /** The client's one profile (4zq): read at the start, filed after. */
  profile?: MarketingDossierPort | undefined;
  /** Told what the turn is truly doing now, as it starts (5bz). */
  step?: ((s: MarketingTurnStep) => void) | undefined;
  /** The client messages the turn's words are, when the host names
   * them: the client's turns are marked with them. */
  saying?: (() => string[] | undefined) | undefined;
  /** The client messages the turn's reply answers, when the host
   * names them: the record stores a reply to them once. */
  answers?: (() => string[] | undefined) | undefined;
  /** Reads every reply before the client does (see the watch file). */
  /** Refuses a paying client while no practice round stands. A host
   * that serves clients must give it. */
  release?: MarketingIntakeRelease | undefined;
  /** Asked before a write that takes an answer in hand away: the open
   * payment page closes, or this says why the change is not taken. */
  beforeChange?: (() => Promise<string | undefined>) | undefined;
  watch?: MarketingWatch | undefined;
  /** Tries the agent gets for one reply before it is refused. */
  tries?: number };

