// Which agent receives, watches, prepares, serves or makes each step
// the client sees (LEDGER 4lx). One constant for each step, taken from
// the roster in org/org.json; the step's own code returns it, and the
// chart reads this table, so the chart can never name an agent the
// code does not use.
export const MARKETING_STEP_AGENTS = {
  /** The client signs up; the account manager receives it. */
  "sign-up": { verb: "receives", agent: "account-manager" },
  /** The account manager watches the payment arrive. */
  payment: { verb: "watches", agent: "account-manager" },
  /** The client's answer on where the site is hosted. */
  "hosting-answer": { verb: "receives", agent: "account-manager" },
  /** The web developer prepares the connection (route and records). */
  connection: { verb: "prepares", agent: "web-developer" },
  /** The set-up guide the client reads is served by the same agent. */
  guide: { verb: "serves", agent: "web-developer" },
  /** Every DNS change under the client's grant is the web developer's. */
  "dns-change": { verb: "makes", agent: "web-developer" },
  /** The same agent ends the grant once the live check has passed. */
  "grant-close": { verb: "closes", agent: "web-developer" },
} as const;

export type MarketingStepAgentId = keyof typeof MARKETING_STEP_AGENTS;
export type MarketingStepAgent = {
  kind: "agent"; id: string; step: MarketingStepAgentId;
  verb: (typeof MARKETING_STEP_AGENTS)[MarketingStepAgentId]["verb"];
};

/** The agent named on a step, in the form a record's `by` takes. */
export function marketingStepAgent(
  step: MarketingStepAgentId,
): MarketingStepAgent {
  const s = MARKETING_STEP_AGENTS[step];
  return { kind: "agent", id: s.agent, step, verb: s.verb };
}
