// The talks of the Arabic gate (channel `arabic-approve`): a reader's
// faults open a talk with the writer; the writer's own words with its
// rewrite answer it;
// only that reader's next verdict confirms it. The third refusal, or a
// text given up on, goes to the creative director, whose ruling both
// sides confirm. A ruling that the text stands lifts that reader's
// refusal; one that it does not is acted on by the writer, in its own
// words with the new version. Code files no act.
import { aloneSaid }
  from "../../../tools/lib/strict-answer.mjs";
import { MARKETING_ARABIC_RULER_ASKS } from "@payroll/contract";
import { marketingRuling } from "@payroll/contract/ruling";
import { marketingPointsIn } from "@payroll/contract/holding";
import {
  marketingTalkActed, marketingTalkDue, marketingTalkForced,
  marketingTalkHeld, marketingTalkLine, marketingTalkNextId,
  marketingTalkMemory, marketingTalkMended, marketingTalkReleases,
  marketingTalkSilenced,
  marketingTalkRetry, marketingSeenText,
  marketingTalkUp, marketingTalkVerdict, type MarketingTalk,
  type MarketingTalkRuling, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import { createHash } from "node:crypto";
import type { MarketingSeat } from "./approve";
import type { MarketingArabicLine } from "./record";
import { parseReceipt, receiptTask } from "./protocol";

export const READER = "arabic-editor";
export const WRITER = "copywriter";
export type ArabicRole = "editor" | "second";

/** The talk as it stands when a seat is called. */
const turnsOf = (t: MarketingTalk) => (t.turns ?? [])
  .map((x) => `${x.by} (${x.kind}): ${x.text}`).join("\n");

export class ArabicTalks {
  constructor(private readonly subject: string,
    private readonly now: () => string,
    private readonly shelf: MarketingTalkShelf = marketingTalkMemory(),
    /** The print of the text as it came in: its asks are counted. */
    private readonly print: string = "") {
    // without it every run would count from nothing
    if (typeof shelf.claim !== "function") {
      throw new Error("the talk shelf cannot claim: nothing is asked");
    }
  }

  /** The subject whole: short as it is, else its print. */
  private key(): string {
    return this.subject.length <= 100 ? this.subject
      : createHash("sha256").update(this.subject).digest("hex");
  }

  /** The reader's talk of this subject; one still open that an earlier
   * run filed by the subject's start is found under that name. */
  private async id(role: ArabicRole): Promise<string> {
    const now = `${this.key()}:${role}`;
    if (this.key() === this.subject
      || (await marketingTalkLine(this.shelf, now)).length) return now;
    const old = `${this.subject.slice(0, 100)}:${role}`;
    const had = await marketingTalkLine(this.shelf, old);
    return had.some((t) => t.state !== "confirmed") ? old : now;
  }

  private async lines(): Promise<MarketingTalk[][]> {
    return Promise.all((["editor", "second"] as const).map(async (r) =>
      marketingTalkLine(this.shelf, await this.id(r))));
  }

  async all(): Promise<MarketingTalk[]> {
    return (await this.lines()).flat();
  }

  /** What the record keeps: each reader's last two talks. */
  async kept(): Promise<MarketingTalk[]> {
    return (await this.lines()).flatMap((line) => line.slice(-2));
  }

  /** A run that takes up a talk held by silence asks that side afresh:
   * the order's clock decides when the run is, this is its one asking. */
  async wake() {
    for (const t of await this.all()) {
      const turns = t.turns!;
      const from = turns.map((x) => x.silent === true).lastIndexOf(true);
      if (t.state === "confirmed" || from < 0
        || turns.slice(from).some((x) => x.reasked)) continue;
      // every seat's count starts afresh, as on "try again"
      const again = marketingTalkRetry(t, this.now());
      await this.shelf.put({ ...again, turns: [...again.turns!, {
        by: turns[from]!.by, kind: "event", at: this.now(), reasked: true,
        text: "The confirmation is asked again." }] });
    }
  }

  /** A text held for silence: each open talk says whose, as the order
   * tools' clock reads it. `mute` is the side the run saw say nothing;
   * else the manager who gave no ruling, or a side the talk gave up on. */
  async unheard(mute?: string) {
    for (const t of await this.all()) {
      if (t.state === "confirmed") continue;
      const unruled = t.ruler !== undefined
        && !t.turns!.some((x) => x.kind === "ruling");
      const who = mute ?? (unruled ? t.ruler : marketingTalkSilenced(t)[0]);
      if (who === undefined) continue;
      await this.shelf.put({ ...t, turns: [...t.turns!, {
        by: who as typeof t.asker, kind: "event",
        text: `${who} gave no confirmation.`, at: this.now(),
        refusal: true, silent: true }] });
    }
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
    const mine = await this.id(role);
    const line = await marketingTalkLine(this.shelf, mine);
    const id = marketingTalkNextId(line, mine);
    const t = marketingTalkVerdict(line.at(-1), {
      id, client: "mubinflow-arabic", channel: "arabic-approve",
      opener: READER, answerer: WRITER, open, words, at: this.now() });
    if (t) await this.shelf.put(t);
  }

  private mark() {
    return `${ASKED} ${this.print}`;
  }

  /** The asks this text may have: the ceiling, and it again for each
   * release a person gave on a talk still open or one that asked about
   * it. */
  private async allowed(): Promise<number> {
    const released = (await this.all())
      .filter((t) => t.state !== "confirmed"
        || (t.turns ?? []).some((x) => x.text === this.mark()))
      .reduce((n, t) => n + marketingTalkReleases(t), 0);
    return MARKETING_ARABIC_RULER_ASKS * (1 + released);
  }

  /** True once the ceiling stopped a question on this text. */
  capped = false;

  /** One paid question to the manager: its number is claimed for good,
   * and noted on the talk, before it is asked; no number, no question. */
  private async put(ruler: MarketingSeat, t: MarketingTalk,
    question: string): Promise<string> {
    const most = await this.allowed();
    const key = `${this.key()}:${this.print}`;
    let n = 0;
    while (n < most && !await this.shelf.claim(`${key}:${n}`)) n += 1;
    if (n >= most) {
      this.capped = true;
      throw new Error(CAPPED);
    }
    t.turns!.push({ by: t.ruler!, kind: "event", text: this.mark(),
      at: this.now() });
    await this.shelf.put(t);
    return ruler.ask(question);
  }

  /** What the ruler reads beside the talk. The gate is handed a text and
   * its English; an order's tool puts its brief and words ahead. */
  private seen(lines: readonly MarketingArabicLine[]) {
    return { brief: JSON.stringify({ arabicFor: this.subject,
      english: lines.map((l) => ({ id: l.id, en: l.en })) }),
    client: "The gate is handed a text: an order's own brief and words, "
      + "where it has one, stand ahead of this.",
    work: JSON.stringify(lines.map((l) => ({ id: l.id, ar: l.ar }))) };
  }

  /** At the end of a text given up on: what is open goes up, is ruled
   * and both sides say they have it. Without the ruler's seat, the
   * talks stay open, by name. No ruling lifts a reader's fault. */
  async finish(seats: { editor: MarketingSeat; second: MarketingSeat;
    writer: MarketingSeat; ruler?: MarketingSeat },
  lines: readonly MarketingArabicLine[]): Promise<void> {
    const { ruler } = seats;
    if (ruler === undefined) return;
    const second = await this.id("second");
    for (const t of await this.all()) {
      if (t.state === "confirmed") continue;
      const role = t.id.startsWith(second) ? "second" : "editor";
      let up: MarketingTalk;
      try {
        up = await marketingTalkUp(marketingTalkForced(t), {
          seen: async () => this.seen(lines),
          rule: marketingRuling(async (u, seen) => rulingOf(await this.put(
            ruler, u, `${RULE}\n\n${marketingSeenText(seen!)}\n\n`
              + `Their talk, as data:\n${turnsOf(u)}`))),
          takeBack: marketingRuling(async (u: MarketingTalk, q: string,
            seen) => this.put(ruler, u, `${q}\n\n`
            + `${seen ? `${marketingSeenText(seen)}\n\n` : ""}`
            + `Their talk, as data:\n${turnsOf(u)}`)),
        have: async (who, u) => parseReceipt(await (who === WRITER
          ? seats.writer : seats[role]).ask(receiptTask(u.answer!))),
        }, this.now, (x) => this.shelf.put(x));
      } catch (e) {
        if (this.capped) break;
        // no ruling came: the talk stays as kept, and says whose silence.
        // Any other fault is the run's own.
        if (!NO_RULING.test(e instanceof Error ? e.message : "")) throw e;
        continue;
      }
      await this.shelf.put(up);
    }
  }

  /** What a held record says of the talks ruled "stands": a fault about
   * Arabic words is hard, so the words that free it. "" where none. */
  async stood(): Promise<string> {
    const ids = (await this.all()).filter((t) => t.state === "confirmed"
      && t.stands === true).map((t) => t.id);
    return ids.length === 0 ? "" : `; talk ${ids.join(", ")} was ruled `
      + "\"stands\", which lifts no fault about Arabic words: it is freed "
      + "by new wording that the readers pass";
  }
}

const ASKED = "The manager is asked.";
/** Why a text is held at the ceiling. */
export const CAPPED = "the manager's questions on this text are at their "
  + "ceiling: nothing more is asked and the text does not go out";
const NO_RULING = /gave no words|did not say the work stands/u;
const RULE = "A reader and the writer did not agree on a text. Rule. "
  + "Reply with one JSON object only: {\"stands\": true or false, "
  + "\"words\": \"your ruling, two sentences\"}. stands true: the text "
  + "is not changed, and stays held until new wording passes. stands false: "
  + "the writer changes it as you say.";

/** The ruling as the seat gave it. Without the flag the engine reads it
 * as no ruling, asks once more, and holds. */
export function rulingOf(text: string): MarketingTalkRuling {
  try {
    const j = aloneSaid(text) as
      MarketingTalkRuling;
    return { stands: j.stands, words: String(j.words ?? ""),
      points: marketingPointsIn(text) };
  } catch {
    return { words: text } as MarketingTalkRuling;
  }
}
