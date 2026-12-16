// The rig of the intake chat tests: the made-up site of the survey
// tests behind a fake viewer, and an agent that plays a script and
// keeps what it was given at each turn.
import {
  marketingIntakeChat, type MarketingIntakeAgent,
  type MarketingIntakeAgentInput, type MarketingIntakeAgentTurn,
} from "../../../src/marketing";
import { t9Rig } from "./t9-kit";
import { ORIGIN, worldAnswers, worldPages } from "../site-world";

export const CLIENT = "demo-bakery";
export const SITE = `${ORIGIN}/`;

export type Script = (i: MarketingIntakeAgentInput) =>
  MarketingIntakeAgentTurn;

/** An agent that answers each call from the next script entry. */
export function scripted(...steps: Script[]) {
  const seen: MarketingIntakeAgentInput[] = [];
  let n = 0;
  const agent: MarketingIntakeAgent = async (i) => {
    seen.push(i);
    const s = steps[Math.min(n++, steps.length - 1)];
    if (!s) throw new Error("no script");
    return s(i);
  };
  return { agent, seen, calls: () => n };
}

export async function chatRig(steps: Script[], o: { site?: boolean } = {}) {
  const r = await t9Rig(o.site === false ? {} : { site: { world:
    worldAnswers(worldPages()) } });
  const s = scripted(...steps);
  const chat = marketingIntakeChat({ ports: r.ports, agent: s.agent });
  return { r, chat, ...s };
}

/** Every plain field of the website service, answered. */
export const PLAIN = [
  ["business", "Dune Bakery, bread and pastry"],
  ["audience", "families in Dubai"], ["goal", "online orders"],
  ["languages", "en+ar"], ["pages", "home, menu, contact"],
  ["brand", "logo and gold colour"], ["contact", "form and phone"],
  ["approver", "the owner"],
].map(([field, value]) => ({ field: field!, value: value! }));
