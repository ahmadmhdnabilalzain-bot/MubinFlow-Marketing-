// Intake: what a new client attaches becomes text an agent may read as
// data, and the trade licence sets the regulated flag. It holds no rule
// of its own: the engine reads the licence, the reader turns files into
// text, and the operator keeps the table.
import { marketingRefuse } from "../ports";
import { marketingSafely } from "./common";
import { marketingJoinGoal } from "./intake-join-cost";
import {
  marketingJoinReader, marketingJoinSecretRefusal,
} from "./intake-join-guard";
import { marketingIntakeAttach } from "./intake-attach";
import { marketingIntakeDetails, marketingIntakeGaps } from "./intake-details";
import { marketingIntakeLicence } from "./intake-licence";
import { marketingIntakeSort } from "./intake-sort-run";
import type {
  MarketingIntakeOptions, MarketingIntakePorts, MarketingIntakeSettings,
} from "./intake-types";

export * from "./intake-types";
export * from "./intake-sort";
export * from "./intake-sort-screen";
export type { MarketingIntakeLicenceAnswer } from "./intake-licence";

/** The extensions read when none are given. */
export const MARKETING_INTAKE_EXTENSIONS: readonly string[] = [
  "pdf", "docx", "doc", "txt", "md", "csv", "xlsx", "png", "jpg",
  "jpeg", "webp",
];

/** The body guard of one file: the reader's own (8 MB). */
export const MARKETING_INTAKE_MAX_BYTES = 8 * 1024 * 1024;
/** Files one client's intake record holds the reading of (the
 * contract's `reads` ceiling); past it the client is told. */
export const MARKETING_INTAKE_MAX_FILES = 20;

/** Makes the intake service over the ports it needs. */
export function marketingIntake(
  ports: MarketingIntakePorts, options: MarketingIntakeOptions,
) {
  const s: MarketingIntakeSettings = {
    reader: marketingJoinReader(options.reader),
    maxFiles: options.maxFiles ?? MARKETING_INTAKE_MAX_FILES,
    maxBytes: options.maxBytes ?? MARKETING_INTAKE_MAX_BYTES,
    maxText: Math.min(options.maxText ?? 2000, 2000),
    allowedExtensions: options.allowedExtensions
      ?? MARKETING_INTAKE_EXTENSIONS,
    maxFullText: options.maxFullText ?? Number.POSITIVE_INFINITY,
    partChars: Math.max(options.partChars ?? 4000, 100),
    maxJudgeChars: options.maxJudgeChars ?? Number.POSITIVE_INFINITY,
    readerTimeoutMs: options.readerTimeoutMs ?? 30_000,
    tableTimeoutMs: options.tableTimeoutMs ?? 30_000,
    ...(options.sorter ? { sorter: options.sorter } : {}),
    ...(options.screen ? { screen: options.screen } : {}) };
  // Before anything is kept or paid for: secrets, then the goal.
  const guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
    (i: unknown) => marketingSafely(async () => {
      const secret = marketingJoinSecretRefusal(i);
      if (secret) return secret;
      const g = marketingJoinGoal(i);
      return g.stop ?? f(g.rest);
    }, () => marketingRefuse(
      "internal-error", "something went wrong inside; what was kept "
      + "may not be what you asked for, so check before you rely on it"));
  return {
    /** Reads attached files into text and keeps it as customer material. */
    attach: guard((i) => marketingIntakeAttach(ports, s, i)),
    /** Reads a trade licence and keeps the regulated answer. */
    readLicence: guard((i) => marketingIntakeLicence(ports, s, i)),
    /** Keeps the website, social links and notes the client gave. */
    saveDetails: guard((i) => marketingIntakeDetails(ports, i)),
    /** Sorts the notes into facts, wishes, limits and claims. */
    sortNotes: guard((i) => marketingIntakeSort(ports, s, i)),
    /** What the onboarding agent still has to ask. */
    gaps: guard((i) => marketingIntakeGaps(ports, i)),
  };
}

/** The intake service. */
export type MarketingIntake = ReturnType<typeof marketingIntake>;
