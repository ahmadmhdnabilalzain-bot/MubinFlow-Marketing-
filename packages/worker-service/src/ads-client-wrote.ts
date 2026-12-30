// A client of a running ads order writes (LEDGER 4un): their money may
// be going on while they ask us to stop. No code guesses what the words
// mean: every one raises the order's one row for the account manager,
// with their words. "done" at 0 pauses every campaign here; a pause the
// platform does not confirm keeps the row open and is told to the
// client as it is. "settled", with the reason, closes it unchanged.
import { createHash } from "node:crypto";
import {
  marketingHeldAlarm, marketingHeldOver, type MarketingStore,
} from "@payroll/marketing/marketing";
import { rowWords } from "./ads-asks";
import { tell, type AdsRun } from "./ads-core";
import { notPausedWords, stoppedNowWords } from "./ads-mend-words";
import { countsLive, settle, switches, want } from "./ads-switch";

export function adsWroteSubject(order: string): string {
  const whole = `ads-wrote ${order}`;
  return whole.length <= 80 ? whole : `ads-wrote ${createHash("sha256")
    .update(order).digest("hex").slice(0, 24)}`;
}

/** The one function for words a client writes on an ads order, by any
 * road: `at` marks the writing, so the same words again are a new one. */
export async function adsClientWrote(store: MarketingStore, client: string,
  order: string, words: string, at: string): Promise<void> {
  const line = words.replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, " ")
    .trim();
  const head = `order ${order}, ${at.slice(0, 16)}: the client wrote`;
  const tail = "If they ask to stop or lower the budget, pause it (done, "
    + "dailyAed 0) and tell them; if nothing changes, settled with why.";
  const whole = `${head}: "${line}". ${tail}`;
  const subject = adsWroteSubject(order);
  const had = await store.get(client, "alarm", `talk-held/${subject}`);
  const before = had.ok && !had.record.closedAt ? had.record.words : undefined;
  if (!await marketingHeldAlarm(store, client, subject, "your message",
    whole.length <= 400 ? whole : `${head}; their words are on this row, `
      + `whole. ${tail}`, at, "run", "account-manager", undefined,
    undefined, undefined, order)) {
    throw new Error(`no row for what the client wrote on order ${order}`);
  }
  const again = before?.split("\n").at(-1) === words;
  await rowWords(store, client, subject, before && !again
    ? `${before}\n${words}` : before ?? words);
}

/** Each support entry of this client not yet put on the order's row. */
async function entries(r: AdsRun, paidAt: string) {
  const got = await r.e.host.ports.store.list(r.client, "support-entry",
    (x) => x.signedIn && x.at >= paidAt);
  if (!got.ok) throw new Error("the client's messages could not be read");
  const seen = r.s.wrote ??= [];
  for (const { record: x } of got.records) {
    if (seen.includes(x.id)) continue;
    await adsClientWrote(r.e.host.ports.store, r.client, r.order,
      x.message, x.at);
    seen.push(x.id);
  }
}

/** The manager's pause, on every campaign; the truth to the client. */
async function pause(r: AdsRun, since: string) {
  r.s.clientStop ??= since;
  let live = false;
  for (const x of await switches(r.e.records, r.client, r.order)) {
    const id = x.built.campaignId;
    await want(r.e, r.client, r.order, id, (s) => {
      s.holds.manager ??= since;
    });
    const s = await settle(r.e, r.p, r.client, r.order, id, r.at);
    if (s && countsLive(s)) {
      live = true;
      await tell(r, `client-stop/${since}/${id}`,
        notPausedWords(s.platform));
    }
  }
  if (live) return;
  await tell(r, `client-stop/${since}/done`, stoppedNowWords());
  if (!await marketingHeldOver(r.e.host.ports.store, r.client,
    adsWroteSubject(r.order), "the pause is confirmed", r.at)) {
    throw new Error("the client's row could not be closed");
  }
}

/** One pass: new words raise the row; a "done" at 0 is carried out. */
export async function clientWrote(r: AdsRun, paidAt: string):
  Promise<void> {
  await entries(r, paidAt);
  const got = await r.e.host.ports.store.get(r.client, "alarm",
    `talk-held/${adsWroteSubject(r.order)}`);
  if (!got.ok) return;
  const { closedAt, answer } = got.record;
  const stop = answer?.reply?.do === "stop" || (answer?.reply?.do === "done"
    && answer.reply.dailyAed === 0);
  if (!closedAt && stop) await pause(r, answer!.at);
}
