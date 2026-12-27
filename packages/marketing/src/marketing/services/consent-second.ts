// The second seat: asked about the client's words alone, never twice for
// the very same words, question and pictures.
import { createHash } from "node:crypto";
import type { MarketingDeclared } from "@payroll/contract";
import { marketingReadingJob } from "./consent-job";
import type { MarketingSentenceVerdict } from "./consent-sentences";
import type { MarketingStore } from "../ports";

type Says = MarketingDeclared[number]["says"];
export type MarketingSecondPicture =
  { picture: string; says: Says; condition: boolean };
export type MarketingSecondAnswer = { pictures: MarketingSecondPicture[];
  sentences?: MarketingSentenceVerdict[] | undefined };

/** It is given our question, the message, the pictures' names and the
 * sentences to judge, and never what the first seat said. A bare list is
 * an answer that says nothing of any sentence. */
export type MarketingSecondSeat = (i: { question?: string | undefined;
  words: string; pictures: string[]; sentences?: string[] | undefined;
  /** Whose money and which chat: the call is in the usage ledger,
   * under the job the chat's answering agent runs under. */
  client: string; chat: string; job: string }) =>
  Promise<MarketingSecondAnswer | MarketingSecondPicture[]>;

/** The answer kept for these very words, question and pictures, else
 * asked and kept. Undefined when the seat gives none. */
export async function marketingSecondAnswer(p: { store: MarketingStore;
  second?: MarketingSecondSeat | undefined },
m: { client: string; chat: string; words: string;
  question?: string | undefined },
pictures: string[], sentences: string[]):
Promise<MarketingSecondAnswer | undefined> {
  const key = createHash("sha256").update(JSON.stringify([m.words,
    m.question ?? "", [...pictures].sort()])).digest("base64url");
  const had = await p.store.get(m.client, "consent-answer", key);
  if (had.ok) return had.record;
  try {
    const got = await p.second?.({ question: m.question, words: m.words,
      pictures, sentences, client: m.client, chat: m.chat,
      job: await marketingReadingJob(p.store, m.client, m.chat) });
    if (!got) return undefined;
    const answer = Array.isArray(got) ? { pictures: got } : got;
    // silent about every picture is no answer, and is not kept
    if (!answer.pictures.length) return undefined;
    await p.store.create(m.client, "consent-answer", { client: m.client,
      id: key, pictures: answer.pictures,
      ...(answer.sentences ? { sentences: answer.sentences } : {}) });
    return answer;
  } catch {
    // down, out of time or unreadable: no answer
    return undefined;
  }
}
