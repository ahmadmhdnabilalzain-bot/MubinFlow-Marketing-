// What the client wrote before anything read it, all of it asked about
// once a picture is there: before the first picture every message counts
// and nothing is bought. A long history goes in parts, each read.
import { marketingClientChats } from "./consent-chats";
import {
  marketingAskClosed, marketingAskDue, marketingReadFiled,
  marketingSaidFiled,
} from "./consent-open";
import { marketingPicturesOf } from "./consent-pictures";
import { marketingPicturePresent, marketingWordsRow }
  from "./consent-row";
import {
  marketingSecondAnswer, type MarketingSecondAnswer,
  type MarketingSecondSeat,
} from "./consent-second";
import {
  marketingAskedSentences, marketingSentencesHeld,
} from "./consent-sentences";
import { marketingConsentKey, MARKETING_STANDING }
  from "./consent-state";
import { marketingUnreadLines, type MarketingUnread }
  from "./consent-unread";
import type { MarketingPorts, MarketingStore } from "../ports";

type Ports = { store: MarketingStore;
  files?: MarketingPorts["files"] | undefined;
  second?: MarketingSecondSeat | undefined };

const PART = 3000;
const EARLIER = "earlier";

/** The lines in parts of at most `PART`, none left out. */
function parts(lines: readonly MarketingUnread[]): MarketingUnread[] {
  const out: MarketingUnread[] = [];
  for (const l of lines) {
    for (let i = 0; i < l.words.length; i += PART) {
      const words = l.words.slice(i, i + PART);
      const last = out.at(-1);
      if (last && last.words.length + words.length < PART) {
        out[out.length - 1] = { ...l,
          words: `${last.words}\n${words}` };
      } else out.push({ ...l, words });
    }
  }
  return out;
}

/** The unread lines of their chats, and words kept from pages. */
async function waiting(store: MarketingStore, client: string,
  except: string | undefined) {
  const said = await store.list(client, "consent-said");
  const kept = await store.list(client, "consent-read",
    (r) => !r.done && r.kept === true);
  if (!said.ok || !kept.ok) throw new Error("consent cannot be read");
  const chats = await marketingClientChats(store, client);
  const lines = marketingUnreadLines(chats,
    said.records.map((r) => r.record));
  const pages = kept.records.map(({ record: r }) =>
    ({ chat: r.chat, at: r.at, words: r.words! }));
  return { kept: kept.records.map((r) => r.record),
    lines: [...lines, ...pages].filter((l) =>
      marketingConsentKey(l.chat, l.at) !== except)
      .sort((a, b) => a.at.localeCompare(b.at)) };
}

/** Whether a part refuses, limits or doubts; null: no readable answer. */
function heard(a: MarketingSecondAnswer | undefined, words: string) {
  if (!a?.pictures.length) return null;
  return marketingSentencesHeld(marketingAskedSentences(words),
    a.sentences).length > 0 || a.pictures.some((s) => s.condition
    || s.says === "no" || s.says === "unclear");
}

/** Asks about every part; the parts that hold, or null if any part got
 * no answer. */
async function asked(p: Ports, client: string,
  lines: readonly MarketingUnread[], names: string[]) {
  const held: MarketingUnread[] = [];
  let all = true;
  for (const part of parts(lines)) {
    const a = await marketingSecondAnswer(p, { client, chat: part.chat,
      words: part.words }, names.length ? names : ["*"],
    marketingAskedSentences(part.words));
    const is = heard(a, part.words);
    if (is === null) all = false;
    else if (is) held.push(part);
  }
  return all ? held : null;
}

export async function marketingAskEarlier(p: Ports, client: string,
  now: string, except?: string): Promise<void> {
  const w = await waiting(p.store, client, except);
  if (!w.lines.length) return;
  const pictures = await marketingPicturesOf(p, client);
  if (!await marketingPicturePresent(p.store, client, pictures.length)) {
    return;
  }
  const id = marketingConsentKey(EARLIER);
  const had = await p.store.get(client, "consent-read", id);
  const open = had.ok && !had.record.done ? had.record : undefined;
  if (open?.due && open.due > now) return;
  const tries = (open?.tries ?? 0) + 1;
  const record = { client, id, chat: EARLIER, at: now };
  await marketingReadFiled(p.store, { ...record, done: false, tries,
    due: marketingAskDue(tries, now) });
  const held = await asked(p, client, w.lines,
    pictures.map((x) => x.name));
  if (!held) {
    await marketingWordsRow(p.store, { ...record,
      words: "what they wrote before" },
    "The second reading failed: held, read again.", id);
    return;
  }
  for (const h of held) {
    await marketingSaidFiled(p.store, { client, chat: h.chat, at: h.at },
      MARKETING_STANDING, "unclear");
    await marketingWordsRow(p.store, { client, ...h },
      "Before a picture was there they said: every one is asked first.");
  }
  for (const l of w.lines) {
    const key = marketingConsentKey(l.chat, l.at);
    if (w.kept.some((k) => k.id === key)) {
      await marketingAskClosed(p.store, { client, ...l }, key);
    } else {
      await marketingSaidFiled(p.store, { client, ...l }, "read", "read");
    }
  }
  await marketingReadFiled(p.store, { ...record, done: true });
}
