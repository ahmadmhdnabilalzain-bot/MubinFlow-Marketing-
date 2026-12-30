// The asking of a support seat, shared by the pass and the re-ask.
import { marketingShowsInternals, marketingSpoken }
  from "@payroll/contract";
import type {
  MarketingSupportAsk, MarketingSupportDrafter,
} from "./support-answer";
import type { MarketingStore } from "../ports/store";
import { marketingStandingRow } from "./standing-row";
import { marketingHeldOver } from "./talks-held";

// marks that turn the reading order; no record takes them
const TURNS = /[\u202a-\u202e\u2066-\u2069]/g;
const BREAKS = /[\s\u0000-\u001f\u007f-\u009f]+/g;

/** A reply on one line, every word kept (4za), and nothing in it that a
 * record refuses: line ends and control marks become one space. */
export const marketingSupportLine = (s: string) =>
  s.replace(TURNS, "").replace(BREAKS, " ").trim();

export const marketingSupportSaid = (d: { en: string; ar: string }) =>
  marketingSpoken(d.en) && marketingSpoken(d.ar)
  // words that show our workings are not an answer
  && !marketingShowsInternals(`${d.en}\n${d.ar}`);

/** For `.catch`: a held call and a refused key mean the seat was never
 * asked, so there is no try to count; every other error goes on. */
export const marketingSupportNotAsked = (e: unknown) => {
  const x = e as { held?: unknown; account?: unknown } | null;
  if (!x?.held && !x?.account) throw e;
};

const KEY_ROW = "key support";

/** `draft`, with the team's one row for a refused key: filed at once,
 * closed by the next answer. */
export function marketingSupportKeyed(env: { store: MarketingStore;
  now: () => string }, draft: MarketingSupportDrafter):
  MarketingSupportDrafter {
  return async (ask) => {
    try {
      const d = await draft(ask);
      if (d.ok && !await marketingHeldOver(env.store, ask.client, KEY_ROW,
        "the seat answered", env.now())) {
        console.error(`the support key row of ${ask.client} stays open`);
      }
      return d;
    } catch (e) {
      if ((e as { account?: unknown } | null)?.account
        && await marketingStandingRow(env.store, ask.client, {
          subject: KEY_ROW, what: "your message",
          head: "our key or credit was refused asking a support seat.",
          why: "Messages are kept and asked again by themselves." },
        env.now()) === "failed") {
        throw new Error("the team was not told of the refused key");
      }
      throw e;
    }
  };
}

/** One asking; one that throws is a failed answer like any other, save
 * where the seat was never asked. */
export async function marketingSupportAsked(draft: MarketingSupportDrafter,
  ask: MarketingSupportAsk) {
  try {
    return await draft(ask);
  } catch (e) {
    const x = e as { held?: unknown; account?: unknown } | null;
    if (x?.held || x?.account) throw e;
    return { ok: false as const, message: String(e), code: undefined };
  }
}
