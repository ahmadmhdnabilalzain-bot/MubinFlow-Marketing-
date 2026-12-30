// The first look at a client's request for a change (LEDGER 4rk, 4rl):
// before it can cost a round. Returns the answer when the request is
// not an ordinary change, or null to go on as one.
import {
  marketingCardRefusal, marketingWordParts,
} from "@payroll/marketing/marketing";
import {
  CLIENT_WORDS_MAX, tooLong,
} from "@payroll/marketing-client-api/limits";

import { randomUUID } from "node:crypto";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";
import {
  ANOTHER_SERVICE, FACT_DONE, LOCKED_WORDS, USE_PICK_SCREEN,
  classifyChange,
} from "../lib/change-rules";
import { chatRouteOf } from "../lib/service-chats";
import { secondsLeft } from "../lib/concept-rules";

export type Guarded = { ok: boolean; code?: string; message?: string;
  free?: boolean };

/** The seconds left to change the pick of a job: -1 when none was made. */
async function pickLeft(k: HostKit, client: string, job: string) {
  const g = await k.ports.store.get(client, "concept-pick", job);
  const now = await k.ports.clock.now();
  if (!g.ok || !now.ok) return -1;
  return secondsLeft(g.record.firstAt, now.instant);
}

const says = (w: { en: string; ar: string }) => `${w.en} / ${w.ar}`;

const TOO_LONG: Guarded = { ok: false, code: "too-long",
  message: "shorten the words and send them again" };

/** Files a fact correction as the client's request; it is free. */
async function fact(k: HostKit, seat: Seat, client: string, job: string,
  words: string): Promise<Guarded> {
  const wordsData = `[fact correction for ${job}, not a revision round] `
    .concat(words);
<<<<<<< HEAD
  if (tooLong(wordsData, "change")) return TOO_LONG;
||||||| merged common ancestors
  if (tooLong(wordsData)) return TOO_LONG;
=======
>>>>>>> origin/claude/w-fourth-join
  const at = await k.ports.clock.now();
  // past what one request holds, numbered requests keep every word
  const parts = tooLong(wordsData)
    ? marketingWordParts(wordsData, CLIENT_WORDS_MAX - 40)
      .map((p, i, all) => `[part ${i + 1} of ${all.length}] ${p}`)
    : [wordsData];
  let kept = at.ok;
  if (at.ok) {
    for (const part of parts) {
      const r = await k.ports.store.create(client, "client-request", {
        id: randomUUID(), client, by: seat.signer, at: at.instant,
        wordsData: part });
      kept = kept && r.ok;
    }
  }
  return kept ? { ok: true, free: true, message: says(FACT_DONE) }
    : { ok: false, code: "unavailable", message: "not kept just now" };
}

export async function guardChange(k: HostKit, seat: Seat, client: string,
  job: string, words: string): Promise<Guarded | null> {
<<<<<<< HEAD
  // the one abuse guard on a client's words: told, never cut (4za)
  if (tooLong(words, "chat")) return TOO_LONG;
||||||| merged common ancestors
  // the one abuse guard on a client's words: told, never cut (4za)
  if (tooLong(words)) return TOO_LONG;
=======
>>>>>>> origin/claude/w-fourth-join
  // a card number is seen and nothing of the words is kept
  const card = marketingCardRefusal(words);
  if (card) return card;
  const c = classifyChange(words);
  if (c.kind === "concept") {
    const left = await pickLeft(k, client, job);
    return left > 0 ? { ok: false, code: "use-pick-screen",
      message: says(USE_PICK_SCREEN) }
      : { ok: false, code: "locked", message: says(LOCKED_WORDS) };
  }
  if (c.kind === "service") return otherService(c.service!);
  return c.kind === "fact" ? fact(k, seat, client, job, words) : null;
}

/** Another service: the link to its own chat. */
function otherService(id: string): Guarded {
  return { ok: false, code: "other-service",
    message: `${says(ANOTHER_SERVICE)} ${chatRouteOf(id)}` };
}
