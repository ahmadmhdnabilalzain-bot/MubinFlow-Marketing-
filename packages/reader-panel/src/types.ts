// The panel's shapes. A piece carries no author: readers are blind.
import { MARKETING_RUNAWAY_CHARS } from "@payroll/contract";
import type { MarketingTalk } from "@payroll/engine/marketing";
import { z } from "zod";

export type Piece = {
  /** The finished Arabic, one entry per line. */
  lines: string[];
  /** Who it is for, in words. */
  audience: string;
  /** Where it appears: a caption, a page, a voice script. */
  channel: string;
  /** The English intent of the source brief (never shown to readers
   * of the Arabic; only the comparing call sees it). */
  intent: string;
  /** The Arabic brand sheet, when the client has one. */
  brandSheet?: string;
};

export type ReaderId = "editor" | "gulf" | "back-translation";
export type Verdict = "passed" | "failed" | "unsure";
export const RISKS = ["legal", "religious", "royal", "national",
  "health"] as const;
export type Risk = typeof RISKS[number];

export const Finding = z.strictObject({
  line: z.number().int().min(1),
  span: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  problem: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  fix: z.string().max(MARKETING_RUNAWAY_CHARS),
  risk: z.enum([...RISKS, "none"]).default("none"),
});
export type Finding = z.infer<typeof Finding>;

/** The reader's own words on its verdict, filed in its talk. */
const Words = z.string().min(1).max(MARKETING_RUNAWAY_CHARS)
  .describe("Your own words on your verdict: each point, in full.");

export const Reading = z.strictObject({
  verdict: z.enum(["passed", "failed", "unsure"]),
  words: Words,
  findings: z.array(Finding).max(60),
});
export const BackReading = z.strictObject({
  verdict: z.enum(["passed", "failed", "unsure"]),
  words: Words,
  findings: z.array(Finding).max(60),
  /** The English meaning, one entry per Arabic line, in order. */
  english: z.array(z.string().min(1).max(MARKETING_RUNAWAY_CHARS)).max(200),
});
export const Drift = z.strictObject({
  drift: z.boolean(),
  points: z.array(z.strictObject({
    english: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
    problem: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  })).max(40),
});

/** One reading kept on record, whole or failed. */
export type ReadingRecord = {
  reader: ReaderId | "compare";
  round: number; attempt: 1 | 2;
  model: string; at: string; seconds: number; costMicros: number;
  ok: boolean; error?: string;
  /** Nothing came back: no judgement, not a bad answer. */
  mute?: true;
  verdict?: Verdict; findings: Finding[]; words?: string;
  english?: string[]; drift?: boolean;
};

export type RiskHit = {
  risk: Risk; line: number; span: string; by: "word-list" | ReaderId;
};

export type PanelResult = {
  status: "passed" | "refused" | "refused-risky";
  rounds: number;
  lines: string[];
  findings: Finding[];
  risks: RiskHit[];
  records: ReadingRecord[];
  costMicros: number;
  /** A reading did not come back and none found a fault: nothing was
   * judged, so the piece is neither passed nor turned down. */
  unread?: string;
  /** The readers' talks with the writer, as they stand. */
  talks: MarketingTalk[];
};
