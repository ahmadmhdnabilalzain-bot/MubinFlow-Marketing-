import { MarketingAction, MarketingRelease } from "@payroll/contract";
import type {
  MarketingNeverId,
  MarketingReleasePerson,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_RELEASE_CODES,
  marketingAsksPerson,
  marketingDecideAction,
} from "./release";
import type { MarketingActionRequest, MarketingReleaseCode }
  from "./release";

/** Every reason a stored action may not be carried out now. */
export const MARKETING_CARRY_CODES = [
  ...MARKETING_RELEASE_CODES,
  "action-closed",
  "no-release",
  "release-other-action",
  "release-wrong-hash",
  "release-other-client",
  "release-withdrawn",
  "release-not-a-person",
  "release-wrong-person",
  "release-before-flag",
] as const;
/** A reason a stored action may not be carried out now. */
export type MarketingCarryCode = (typeof MARKETING_CARRY_CODES)[number];

/** A stored action, today's facts, the flags raised and the releases. */
export type MarketingCarryInput = {
  action: MarketingAction;
  facts: Omit<MarketingActionRequest,
    "action" | "agent" | "client" | "flags">;
  flags: readonly { id: MarketingNeverId; raisedAt: string }[];
  releases: readonly MarketingRelease[];
};

/** Allowed by the decision of today, or by a person's release. */
export type MarketingCarryAnswer =
  | { ok: true; via: "decision"; basis: "alone" | "standing" | "protective" }
  | { ok: true; via: "release"; releases: readonly string[] }
  | (MarketingRefusal<MarketingCarryCode>
    & { persons?: readonly MarketingReleasePerson[] });

const OPEN = ["stored", "held", "leased"];
const no = (code: MarketingCarryCode, message: string) =>
  marketingRefuse(code, message);
const time = (t: string) => Date.parse(t);

type Verdict = { ok: true; kind: MarketingReleasePerson }
  | { ok: false; code: MarketingCarryCode };

function judge(raw: MarketingRelease, i: MarketingCarryInput,
  persons: readonly MarketingReleasePerson[]): Verdict {
  const bad = (code: MarketingCarryCode): Verdict => ({ ok: false, code });
  const p = MarketingRelease.safeParse(raw);
  if (!p.success) return bad("release-not-a-person");
  const r = p.data;
  const named = r.actions.find((a) => a.action === i.action.id);
  if (r.client !== i.action.client) return bad("release-other-client");
  if (!named) return bad("release-other-action");
  if (named.payloadHash !== i.action.payload.hash) {
    return bad("release-wrong-hash");
  }
  if (r.withdrawnAt !== undefined) return bad("release-withdrawn");
  if (!persons.includes(r.personKind)) return bad("release-wrong-person");
  const late = i.flags.some((f) => time(r.at) <= time(f.raisedAt));
  return late ? bad("release-before-flag")
    : { ok: true, kind: r.personKind };
}

function byRelease(i: MarketingCarryInput,
  persons: readonly MarketingReleasePerson[]): MarketingCarryAnswer {
  const named = i.releases.filter((r) => (r as MarketingRelease).actions
    ?.some?.((a) => a.action === i.action.id));
  const verdicts = named.map((r) => ({ r, v: judge(r, i, persons) }));
  const good = verdicts.filter((x) => x.v.ok);
  const have = new Set(good.map((x) => x.v.ok && x.v.kind));
  if (persons.every((p) => have.has(p))) {
    return { ok: true, via: "release", releases: good.map((x) => x.r.id) };
  }
  const why = verdicts.find((x) => !x.v.ok)?.v;
  const code = why && !why.ok ? why.code : "no-release";
  return { ...no(code, "No valid person's release names this action."),
    persons };
}

/** Decides if a stored action may be carried out now, and on what. */
export function marketingMayCarryOut(
  input: MarketingCarryInput,
): MarketingCarryAnswer {
  const a = MarketingAction.safeParse(input.action);
  if (!a.success) return no("invalid-request", "The action is not valid.");
  if (!OPEN.includes(a.data.state)) {
    return no("action-closed", "The action is already closed.");
  }
  const d = marketingDecideAction({
    ...input.facts, action: a.data.classId, agent: a.data.agent,
    client: a.data.client, flags: input.flags.map((f) => f.id),
  });
  if (d.ok) return { ok: true, via: "decision", basis: d.basis };
  if (!marketingAsksPerson(d.code as MarketingReleaseCode)) {
    return no(d.code, d.message);
  }
  return byRelease({ ...input, action: a.data }, d.persons ?? ["client"]);
}
