// The lines the random chats play: every line of every service's list,
// with what the stand-in client truly answers and what it says instead.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeKnown }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";
import { valueOf } from "./list-kit";

type St = MarketingIntakeChatState;

type Kind = "words" | "must" | "list" | "file" | "consent";
export type Line = { field: string; kind: Kind; true: string[]; bad: string[] };

/** Lines the chat answers that a second true value is known for. */
const KNOWN: Record<string, Omit<Line, "field">> = {
  offer: { kind: "words", true: ["Custom cakes", "Cakes for offices"],
    bad: ["later", "I will send it later", "what do you mean?", "eh?"] },
  licence: { kind: "must", true: ["DED licence 100200", "DED licence 4432"],
    bad: ["none", "in process", "later", "applied, application 5567"] },
  language: { kind: "list", true: ["english", "arabic"],
    bad: ["Urdu", "both of them", "later"] },
};
const BAD = ["later", "what do you mean?", "eh?"];

const TALE = ("A visitor reads what we bake, picks a cake, writes to us, "
  + "agrees a date and a price, then collects it from our kitchen.")
  .split(" ");
const story = (words: number) => Array.from({ length: words + 10 },
  (_, i) => TALE[i % TALE.length]).join(" ");

/** Every line of the service's list, as the stand-in client answers it. */
export function linesOf(service: St["service"]): Line[] {
  return marketingIntakeKnown(service).flatMap((field): Line[] => {
    const q = marketingIntakeLine(service, field);
    if (!q) return [];
    if (field === "logoFiles" && q.waitsFor !== undefined) {
      return [{ field, kind: "file", true: ["our logo file"],
        bad: ["we will send it", "it is on our van", "later"] }];
    }
    if (q.answer === "consent") {
      return [{ field, kind: "consent", true: ["yes, we agree"],
        bad: ["no, not that", "later"] }];
    }
    return [{ field, ...KNOWN[field] ?? { kind: q.oneOf || q.ruled
      ? "list" : "words", bad: BAD,
    // a story is judged by the client's own words: a whole one
    true: [q.minWords ? story(q.minWords) : valueOf(service, field)] } }];
  });
}

/** Every line some seed has played. */
export const played = new Set<string>();
