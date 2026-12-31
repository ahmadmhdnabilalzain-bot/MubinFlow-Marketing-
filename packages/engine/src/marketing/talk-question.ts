// A side does not turn a ruling down: it asks about it, the manager
// answers each new question in full, and the side is asked again
// (LEDGER 5df). Only the very same question, answered, rests.
import {
  marketingTalkRuledAgain, marketingTalkSlow, type MarketingTalk,
} from "./talks";
import {
  marketingTalkHold as hold, marketingTalkNote as note,
} from "./talk-asked";

/** Heads the event of a maker's question over the ruled work. */
const ASKS = "Asks about the ruling: ";

/** The maker asked `words` as the work was put to it. `answer(shown)` asks
 * the manager; without one the question waits on the talk. */
export async function marketingTalkQuestioned(t: MarketingTalk,
  words: string, at: string, answer?: (shown: MarketingTalk) =>
    Promise<{ talk: MarketingTalk; words: string | null }>):
  Promise<MarketingTalk> {
  const text = `${ASKS}${words}`;
  const still = `${t.to} still asks: ${words}`;
  const rests = (silent: boolean) =>
    hold(t, t.to, still, at, { silent });
  if (!answer || t.turns!.some((x) => x.text === text)) return rests(false);
  // after three rulings the next waits for the talk to come back
  const since = t.turns!.slice(t.turns!.map((x) => x.kind)
    .lastIndexOf("ruling") + 1);
  if (marketingTalkSlow(t) && !since.some((x) => x.reasked)) {
    return rests(true);
  }
  const asked = note(t, t.to, text, at);
  const got = await answer({ ...asked,
    answer: `${asked.answer}\n\n${t.to} ${text}` });
  if (got.words === null) return rests(true);
  const next = marketingTalkRuledAgain(
    { ...asked, turns: got.talk.turns! }, t.ruler!,
    got.words, at, false);
  if (!next.ok) throw new Error(`talk ${t.id}: ${next.why}`);
  return next.talk;
}
