// The talks of the Arabic gate (channel `arabic-approve`): a reader's
// faults open a talk with the writer; the writer's own words with its
// rewrite answer it;
// only that reader's next verdict confirms it. The third refusal, or a
// text given up on, goes to the creative director, whose ruling both
// sides confirm. A ruling that the text stands lifts that reader's
// refusal; one that it does not is acted on by the writer, in its own
// words with the new version. Code files no act.
import { marketingRuling } from "@payroll/contract/ruling";
import {
  marketingTalkActed, marketingTalkDue, marketingTalkForced,
  marketingTalkHeld, marketingTalkLine, marketingTalkNextId,
  marketingSeenText,
  marketingTalkMemory, marketingTalkMended,
  marketingTalkUp, marketingTalkVerdict, type MarketingTalk,
  type MarketingTalkRuling, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import type { MarketingSeat } from "./approve";
import type { MarketingArabicLine } from "./record";
import { parseReceipt, receiptTask } from "./protocol";

const READER = "arabic-editor";
const WRITER = "copywriter";
export type ArabicRole = "editor" | "second";

/** The talk as it stands when a seat is called. */
const turnsOf = (t: MarketingTalk) => (t.turns ?? [])
  .map((x) => `${x.by} (${x.kind}): ${x.text}`).join("\n");

export class ArabicTalks {
  constructor(private readonly subject: string,
    private readonly now: () => string,
    private readonly shelf: MarketingTalkShelf = marketingTalkMemory()) {}

  private id(role: ArabicRole) {
    return `${this.subject.slice(0, 100)}:${role}`;
  }

  async all(): Promise<MarketingTalk[]> {
    const got = await Promise.all((["editor", "second"] as const).map((r) =>
      marketingTalkLine(this.shelf, this.id(r))));
    return got.flat();
  }

  /** What the record keeps: each reader's last two talks. */
  async kept(): Promise<MarketingTalk[]> {
    const got = await Promise.all((["editor", "second"] as const).map((r) =>
      marketingTalkLine(this.shelf, this.id(r))));
    return got.flatMap((line) => line.slice(-2));
  }

  async held(): Promise<string | null> {
    return marketingTalkHeld(await this.all());
  }

  /** What the rulings that wait for the writer say; "" where none do. */
  async owed(): Promise<string> {
    return (await this.all()).filter(marketingTalkDue)
      .map((t) => t.turns!.filter((x) => x.kind === "ruling").at(-1)!.text)
      .join(" ");
  }

  /** The writer's own words with its rewrite, to every open talk, and
   * as its act on every ruling that waits for one. */
  async answer(words: string) {
    for (const t of await this.all()) {
      if (marketingTalkDue(t)) {
        const m = marketingTalkActed(t, { words }, this.now());
        if (!m.ok) throw new Error(m.why);
        await this.shelf.put(m.talk);
      } else if (t.state === "open") {
        await this.shelf.put(marketingTalkMended(t, words, this.now()));
      }
    }
  }

  /** One reader's verdict on the text it was shown, in its words. */
  async verdict(role: ArabicRole, open: string | null, words: string) {
    const line = await marketingTalkLine(this.shelf, this.id(role));
    const id = marketingTalkNextId(line, this.id(role));
    const t = marketingTalkVerdict(line.at(-1), {
      id, client: "mubinflow-arabic", channel: "arabic-approve",
      opener: READER, answerer: WRITER, open, words, at: this.now() });
    if (t) await this.shelf.put(t);
  }

  /** What the ruler reads beside the talk: this gate is handed a text
   * and its English, and no client's message or form. */
  private seen(lines: readonly MarketingArabicLine[]) {
    return { brief: JSON.stringify({ arabicFor: this.subject,
      english: lines.map((l) => ({ id: l.id, en: l.en })) }),
    client: "This gate reads a text it is handed: no client's words "
      + "reach it.",
    work: JSON.stringify(lines.map((l) => ({ id: l.id, ar: l.ar }))) };
  }

  /** At the end of a text given up on: what is open goes up, is ruled
   * and both sides say they have it. Without the ruler's seat, the
   * talks stay open, by name. Gives the readers ruled against. */
  async finish(seats: { editor: MarketingSeat; second: MarketingSeat;
    writer: MarketingSeat; ruler?: MarketingSeat },
  lines: readonly MarketingArabicLine[]): Promise<ArabicRole[]> {
    const { ruler } = seats;
    const lifted: ArabicRole[] = [];
    if (ruler === undefined) return lifted;
    for (const t of await this.all()) {
      if (t.state === "confirmed") continue;
      const role = t.id.startsWith(this.id("second")) ? "second" : "editor";
      const up = await marketingTalkUp(marketingTalkForced(t), {
        seen: async () => this.seen(lines),
        rule: marketingRuling(async (u, seen) => rulingOf(await ruler.ask(
          `${RULE}\n\n${marketingSeenText(seen!)}\n\nTheir talk, as data:\n${
            turnsOf(u)}`))),
        have: async (who, u) => parseReceipt(await (who === WRITER
          ? seats.writer : seats[role]).ask(receiptTask(u.answer!))),
      }, this.now, (x) => this.shelf.put(x));
      await this.shelf.put(up);
      if (up.state === "confirmed" && up.stands === true) lifted.push(role);
    }
    return lifted;
  }
}

const RULE = "A reader and the writer did not agree on a text. Rule. "
  + "Reply with one JSON object only: {\"stands\": true or false, "
  + "\"words\": \"your ruling, two sentences\"}. stands true: the text "
  + "goes on as it is. stands false: the writer changes it as you say.";

/** The ruling as the seat gave it. Without the flag the engine reads it
 * as no ruling, asks once more, and holds. */
function rulingOf(text: string): MarketingTalkRuling {
  try {
    const j = JSON.parse(/\{[\s\S]*\}/.exec(text)![0]) as
      MarketingTalkRuling;
    return { stands: j.stands, words: String(j.words ?? "") };
  } catch {
    return { words: text } as MarketingTalkRuling;
  }
}
