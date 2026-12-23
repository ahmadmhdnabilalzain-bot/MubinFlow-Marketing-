// The pre-flight run: every gate that applies to a piece, before it is
// published or sent. The run holds if any gate holds, goes to a blind reader
// if none holds and one does, and passes only when all pass. Facts a
// kind of piece needs and the caller left out hold it: unread counts
// as not shown. A pass is "within the rules we hold", never "legal".
import { MARKETING_RUNAWAY_CHARS } from "@payroll/contract";
import { z } from "zod";
import {
  MARKETING_PREFLIGHT_NOTE, marketingPreflightBad,
  marketingPreflightDate,
} from "./preflight-common";
import type {
  MarketingGateResult, MarketingPreflightRefusal,
  MarketingPreflightTopic,
} from "./preflight-common";
import { marketingPreflightClaims } from "./preflight-claims";
import { marketingPreflightOffers } from "./preflight-offers";
import { marketingPreflightEndorsement } from "./preflight-endorsement";
import { marketingPreflightConsent } from "./preflight-consent";
import { marketingPreflightPolicy } from "./preflight-policy";
import { marketingRefuse } from "./common";

const Input = z.strictObject({
  kind: z.enum(["post", "ad", "creator-post", "message"]),
  text: z.string().max(MARKETING_RUNAWAY_CHARS),
  today: marketingPreflightDate,
  claims: z.unknown().optional(),
  offer: z.unknown().optional(),
  endorsement: z.unknown().optional(),
  consent: z.unknown().optional(),
  policy: z.unknown().optional(),
  /** The client's refund, returns, delivery and warranty terms. */
  terms: z.unknown().optional(),
  /** Products for babies and children raise the level; read here, at
   * the top level, and passed to the claims gate. */
  audience: z.enum(["general", "babies-children"]).optional(),
});

/** What the run came to. */
export type MarketingPreflightRun = {
  ok: true;
  outcome: "pass" | "hold" | "read";
  gates: MarketingGateResult[];
  note: string;
};

const obj = (x: unknown): Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x)
    ? x as Record<string, unknown> : {};

function missing(gate: MarketingPreflightTopic, what: string):
  MarketingGateResult {
  return { ok: true, gate, outcome: "hold", note: MARKETING_PREFLIGHT_NOTE,
    findings: [{ rule: "facts-missing", source: "pre-flight rule",
      reason: `${what} are not given, so the gate cannot be run.` }] };
}

const NESTED = ["offer", "endorsement", "consent", "policy", "terms"];

/** The refusal when `audience` sits inside a gate that does not read it. */
function misplacedAudience(f: z.output<typeof Input>) {
  const at = NESTED.find((k) => "audience" in obj((f as
    Record<string, unknown>)[k]));
  return at === undefined ? undefined : marketingRefuse("invalid-input",
    `"audience" is not read inside "${at}": put it at the top level of the `
    + 'pre-flight input ("general" or "babies-children").');
}

/** Runs the gates a piece needs and joins their answers. */
export function marketingPreflightRun(input: unknown):
  MarketingPreflightRun | MarketingPreflightRefusal {
  const p = Input.safeParse(input);
  if (!p.success) return marketingPreflightBad();
  const f = p.data;
  const bad = misplacedAudience(f);
  if (bad) return bad;
  const audience = f.audience === undefined ? {}
    : { audience: f.audience };
  const base = { text: f.text, today: f.today };
  const terms = f.terms === undefined ? {} : { terms: f.terms };
  const gates: (MarketingGateResult | MarketingPreflightRefusal)[] = [
    marketingPreflightClaims({ ...obj(f.claims), ...base,
      ...audience }),
    marketingPreflightOffers({ ...base, ...(f.offer === undefined ? {}
      : { offer: f.offer }), ...terms }),
    marketingPreflightPolicy({ ...obj(f.policy), ...base, ...terms }),
  ];
  if (f.kind === "creator-post") gates.push(f.endorsement === undefined
    ? missing("endorsement", "The creator's return and permit")
    : marketingPreflightEndorsement({ ...obj(f.endorsement), ...base }));
  if (f.kind === "message") gates.push(f.consent === undefined
    ? missing("consent", "The list's basis and record")
    : marketingPreflightConsent({ ...obj(f.consent), today: f.today }));
  const done = gates;
  if (done.some((g) => !g.ok)) return marketingPreflightBad();
  const ok = done as MarketingGateResult[];
  const outcome = ok.some((g) => g.outcome === "hold") ? "hold"
    : ok.some((g) => g.outcome === "read") ? "read" : "pass";
  return { ok: true, outcome, gates: ok, note: MARKETING_PREFLIGHT_NOTE };
}
