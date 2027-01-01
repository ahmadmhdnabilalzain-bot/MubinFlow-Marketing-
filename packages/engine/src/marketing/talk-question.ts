// A side does not turn a ruling down: it asks about it, the manager
// answers each new question in full, and the side is asked again
// (LEDGER 5df). Only the very same question, answered, rests.
import {
  marketingTalkRuledAgain, marketingTalkSlow, type MarketingTalk,
} from "./talks";
import {
  marketingTalkHold as hold, marketingTalkNote as note,
  MARKETING_TALK_RETRY as RETRY,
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
  const rests = (silent: boolean, on = t) =>
    hold(on, t.to, still, at, { silent });
  // said before the ruling in force, so the manager has answered it
  const kinds = t.turns!.map((x) => x.kind);
  const last = kinds.lastIndexOf("ruling");
  const answered = last >= 0 && t.turns!.slice(kinds.indexOf("ruling"), last)
    .some((x) => x.by === t.to && x.text === text);
  if (!answer) return rests(false);
  // the same question rests for the clock, which asks the maker again
  if (answered) return rests(true, note(t, t.to, text, at));
  // after three rulings the next waits for the talk to come back
  const since = t.turns!.slice(last + 1);
  if (marketingTalkSlow(t) && !since.some((x) => x.reasked
    || (x.kind === "event" && x.text === RETRY))) {
    return rests(true);
  }
  const asked = note(t, t.to, text, at);
  const got = await answer({ ...asked,
    answer: `${asked.answer}\n\n${t.to} ${text}` });
  // a silent manager: the question and what was asked stay on the talk
  if (got.words === null) {
    return rests(true, { ...asked, turns: got.talk.turns! });
  }
  const next = marketingTalkRuledAgain(
    { ...asked, turns: got.talk.turns! }, t.ruler!,
    got.words, at, false);
  if (!next.ok) throw new Error(`talk ${t.id}: ${next.why}`);
  return next.talk;
}
