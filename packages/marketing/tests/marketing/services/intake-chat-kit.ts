// The rig of the intake chat tests: the made-up site of the survey
// tests behind a fake viewer, an agent that plays a script and a
// reviewer that plays a list of verdicts; both keep what they got.
import {
  marketingIntakeChat, type MarketingIntakeAgent,
  type MarketingIntakeAgentInput, type MarketingIntakeAgentTurn,
  type MarketingIntakeReviewer, type MarketingIntakeReviewerInput,
  type MarketingIntakeVerdict,
} from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { ORIGIN, worldAnswers, worldPages } from "../site-world";

export const CLIENT = "demo-bakery";
export const SITE = `${ORIGIN}/`;

export type Script = (i: MarketingIntakeAgentInput) =>
  MarketingIntakeAgentTurn;

/** What the agent records first (LEDGER 4ph, 4pi): the client's words
 * and the sector it resolved them to. The scripts add it to the first
 * turn that does not carry one, as the real agent does. */
export const SECTOR = { words: "A home bakery selling custom cakes.",
  id: "food-drink" };

/** An agent that answers each call from the next script entry. */
export function scripted(...steps: Script[]) {
  return scriptedWith(true, ...steps);
}

/** As `scripted`; with `first` false the scripts are given as they are. */
export function scriptedWith(first: boolean, ...steps: Script[]) {
  const seen: MarketingIntakeAgentInput[] = [];
  let n = 0;
  const agent: MarketingIntakeAgent = async (i) => {
    seen.push(i);
    const s = steps[Math.min(n++, steps.length - 1)];
    if (!s) throw new Error("no script");
    const t = s(i);
    const spoke = i.state.turns.some((x) => x.from === "client");
    return first && spoke && i.state.sector === undefined
      && t.sector === undefined ? { ...t, sector: SECTOR } : t;
  };
  return { agent, seen };
}

/** A reviewer that gives each verdict in turn, then the last again. */
export function verdicts(...v: (MarketingIntakeVerdict | Error)[]) {
  const seen: MarketingIntakeReviewerInput[] = [];
  let n = 0;
  const reviewer: MarketingIntakeReviewer = async (i) => {
    seen.push(i);
    const x = v[Math.min(n++, v.length - 1)]!;
    if (x instanceof Error) throw x;
    return x;
  };
  return { reviewer, seen };
}

export const YES: MarketingIntakeVerdict = { enough: true, gaps: [] };

export async function chatRig(steps: Script[],
  v: (MarketingIntakeVerdict | Error)[] = [YES],
  o: { reader?: boolean; logos?: Parameters<typeof worldAnswers>[1] } = {}) {
  const r = await t9Rig({ site: { world: worldAnswers(worldPages(),
    o.logos ?? {}) } });
  const s = scripted(...steps);
  const rv = verdicts(...v);
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent,
    reviewer: rv.reviewer,
    ...(o.reader ? { reader: async ({ bytes }) => ({ ok: true as const,
      text: new TextDecoder().decode(bytes) }) } : {}) });
  return { r, chat, seen: s.seen, reviews: rv.seen };
}

/** The floor of a client with no site, and a brief in the agent's own
 * headings. */
export const NEW_FLOOR = [{ field: "contact", value: "Mariam, 0501234567" },
  { field: "language", value: "English and Arabic" },
  { field: "site", value: "none" }];
export const BRIEF = [{ heading: "The business",
  text: "A home bakery selling custom cakes in Dubai." },
{ heading: "Pages wanted", text: "Home, shop, about, contact." }];

export const BRAND_NONE = { kind: "none" };
export const BRAND_OWN = { kind: "existing",
  logo: { file: "logo.svg", from: "current-site" },
  colours: [{ hex: "C9A227", from: "current-site" }], fonts: [], tone: [],
  confirmedByClient: true };
