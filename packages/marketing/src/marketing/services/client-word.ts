// What the client's own message says (consent is a hard rule: a yes is
// said, never assumed). The one who reads the words declares yes, no or
// unclear; the code checks the rest: the words are a whole message the
// client typed, they answer the question quoted, and a message that
// plainly refuses is never taken as a yes. It can only stop, never grant.
import type { MarketingClientWord } from "@payroll/contract";

type Turn = { from: "agent" | "client"; text: string };

const squash = (s: string) => s.normalize("NFC").toLowerCase()
  .replace(/[\u2019\u02bc]/g, "'").replace(/\s+/g, " ").trim();

/** Words that refuse, in English and Arabic. */
const REFUSES = new RegExp("(^|[^\\p{L}])(no|nope|not|never|none|stop|"
  + "refused?|don'?t|do ?n[o']t|can'?t|cannot|won'?t|without|"
  + "\u0644\u0627|\u0644\u0623|\u0644\u0646|\u0644\u064a\u0633|"
  + "\u0644\u064a\u0633\u062a|\u0623\u0628\u062f\u0627|"
  + "\u0623\u0628\u062f\u064b\u0627|\u0623\u0631\u0641\u0636|"
  + "\u0646\u0631\u0641\u0636|\u0631\u0641\u0636|\u062a\u0648\u0642\u0641|"
  + "\u0623\u0648\u0642\u0641|\u0645\u0645\u0646\u0648\u0639|\u0645\u0648|"
  + "\u0645\u0634|\u0628\u062f\u0648\u0646)(?![\\p{L}])", "u");

export const marketingRefusesPlainly = (words: string): boolean =>
  REFUSES.test(squash(words));

/** A turn the system wrote on the client's side is not their words. */
const note = (t: Turn) => t.from === "client"
  && t.text.startsWith("[the client ");

export type MarketingClientRead =
  { ok: true; answer: MarketingClientWord["answer"]; turn: number;
    latest: boolean } | { ok: false; why: string };

/** Each message of the client: the turns they typed in one go, with
 * what was asked of them just before. */
function messages(turns: readonly Turn[]) {
  const out: { at: number; parts: string[]; asked: string }[] = [];
  let asked: string[] = [];
  let open: (typeof out)[number] | undefined;
  turns.forEach((t, at) => {
    if (note(t)) return;
    if (t.from === "agent") {
      if (open) asked = [];
      open = undefined;
      asked.push(t.text);
    } else if (open) { open.parts.push(t.text); open.at = at;
    } else {
      open = { at, parts: [t.text], asked: squash(asked.join(" ")) };
      out.push(open);
    }
  });
  return out;
}

export function marketingClientRead(turns: readonly Turn[],
  w: MarketingClientWord): MarketingClientRead {
  const want = squash(w.words);
  const all = messages(turns);
  const found = all.filter((m) => squash(m.parts.join(" ")) === want
    || m.parts.some((p) => squash(p) === want)).at(-1);
  if (!found) {
    return { ok: false, why: "those words are not a whole message the "
      + "client typed" };
  }
  if (!found.asked.includes(squash(w.question))) {
    return { ok: false, why: "that message does not answer that question: "
      + "ask the client, and read the reply to your question" };
  }
  const answer = w.answer === "yes" && marketingRefusesPlainly(w.words)
    ? "unclear" : w.answer;
  return { ok: true, answer, turn: found.at, latest: found === all.at(-1) };
}
