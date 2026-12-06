import type {
  MarketingArtifactId,
  MarketingStatus,
} from "@payroll/contract";
import { marketingLifecycleRow } from "./common";
import type { MarketingNeed } from "./common";

/** Every reason a start is refused. */
export const MARKETING_GATE_CODES = [
  "unknown-artifact",
  "needs-missing",
] as const;
/** A reason a start is refused. */
export type MarketingGateCode = (typeof MARKETING_GATE_CODES)[number];

/** An artifact that exists for the client: its latest live version. */
export type MarketingHave = {
  artifact: MarketingArtifactId;
  version: number;
  status: MarketingStatus;
  clientApproved: boolean;
};

/** Which version of the artifact is to start, and which conditions hold. */
export type MarketingStartOptions = {
  version?: 1 | 2;
  conditions?: readonly string[];
};

/** A need that is not met, and what is there instead. */
export type MarketingMissing = {
  artifact: MarketingArtifactId;
  needed: "draft" | "signed-off";
  version?: number;
  clientApproved?: true;
  there: { version: number; status: MarketingStatus;
    clientApproved: boolean } | null;
};

/** The answer: `ok`, what is missing, and the conditions to declare. */
export type MarketingStartResult = {
  ok: boolean;
  code?: MarketingGateCode;
  message?: string;
  missing: MarketingMissing[];
  advice: MarketingNeed[];
};

const DONE: readonly MarketingStatus[] = ["signed-off", "released"];

function wantedVersion(n: MarketingNeed): number {
  return n.version === undefined ? 1 : Number(n.version.replace(/^v/, ""));
}

function met(n: MarketingNeed, h: MarketingHave | undefined): boolean {
  if (!h) return false;
  if (n.status === "signed-off" && !DONE.includes(h.status)) return false;
  if (n.clientApproved === true && !h.clientApproved) return false;
  return h.version >= wantedVersion(n);
}

function missingOf(n: MarketingNeed, h: MarketingHave | undefined) {
  const m: MarketingMissing = {
    artifact: n.artifact,
    needed: n.status,
    there: h
      ? { version: h.version, status: h.status,
        clientApproved: h.clientApproved }
      : null,
  };
  if (n.version !== undefined) m.version = wantedVersion(n);
  if (n.clientApproved === true) m.clientApproved = true;
  return m;
}

/**
 * The current document of each artifact: the latest version that is not
 * superseded, whatever the order of `have`.
 */
export function marketingCurrent<T extends MarketingHave>(
  have: readonly T[],
): T[] {
  const best = new Map<string, T>();
  for (const h of have) {
    const top = best.get(h.artifact);
    if (h.status !== "superseded" && (!top || h.version > top.version)) {
      best.set(h.artifact, h);
    }
  }
  return [...best.values()];
}

/** Says whether an artifact may start, given what exists. */
export function marketingCanStart(
  artifact: MarketingArtifactId,
  have: readonly MarketingHave[],
  options: MarketingStartOptions = {},
): MarketingStartResult {
  const row = marketingLifecycleRow(artifact);
  if (!row) {
    return { ok: false, code: "unknown-artifact", missing: [], advice: [],
      message: "The artifact has no lifecycle row." };
  }
  const live = marketingCurrent(have);
  const held = options.conditions ?? [];
  const when = row.needsWhen ?? [];
  const gates = [
    ...row.needs,
    ...(options.version === 2 ? (row.needsV2 ?? []) : []),
    ...when.filter((n) => n.when !== undefined && held.includes(n.when)),
  ];
  const advice = when.filter((n) => n.when === undefined
    || !held.includes(n.when));
  const missing = gates
    .map((n) => ({ n, h: live.find((x) => x.artifact === n.artifact) }))
    .filter(({ n, h }) => !met(n, h))
    .map(({ n, h }) => missingOf(n, h));
  if (missing.length === 0) return { ok: true, missing, advice };
  return { ok: false, code: "needs-missing", missing, advice,
    message: `${missing.length} need(s) are not met yet.` };
}
