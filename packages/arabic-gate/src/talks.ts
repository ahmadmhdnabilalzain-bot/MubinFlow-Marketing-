// The talks of the Arabic gate (channel `arabic-approve`): a reader's
// faults open a talk with the writer; the writer's rewrite answers it;
// only that reader's next verdict confirms it. The third refusal, or a
// text given up on, goes to the creative director, whose ruling both
// sides confirm. A held text stays held: a ruling never approves it.
import {
  marketingTalkForced, marketingTalkHeld, marketingTalkMemory,
  marketingTalkMended,
  marketingTalkUp, marketingTalkVerdict, type MarketingTalk,
  type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import type { MarketingSeat } from "./approve";

const READER = "arabic-editor";
const WRITER = "copywriter";
export type ArabicRole = "editor" | "second";

export class ArabicTalks {
  constructor(private readonly subject: string,
    private readonly now: () => string,
    private readonly shelf: MarketingTalkShelf = marketingTalkMemory()) {}

  private id(role: ArabicRole) {
    return `${this.subject.slice(0, 100)}:${role}`;
  }

  async all(): Promise<MarketingTalk[]> {
    const got = await Promise.all((["editor", "second"] as const).map((r) =>
      this.shelf.get(this.id(r))));
    return got.filter((t): t is MarketingTalk => t !== undefined);
  }

  async held(): Promise<string | null> {
    return marketingTalkHeld(await this.all());
  }

  /** The writer's rewrite, with its own words on it, answers every
   * talk that waits for it; kept at once, so a stopped run has it. */
  async answered(words: string) {
    for (const t of await this.all()) {
      await this.shelf.put(marketingTalkMended(t, words, this.now()));
    }
  }

  /** One reader's verdict on the text it was shown, in its words. */
  async verdict(role: ArabicRole, open: string | null, said: string) {
    const id = this.id(role);
    const t = marketingTalkVerdict(await this.shelf.get(id), {
      id, client: "mubinflow-arabic", channel: "arabic-approve",
      opener: READER, answerer: WRITER, open, said, at: this.now() });
    if (t) await this.shelf.put(t);
  }

  /** A talk that went up and was not finished. */
  async wentUp(): Promise<boolean> {
    return (await this.all()).some((t) => t.ruler !== undefined
      && t.state !== "confirmed");
  }

  /** At the end of a text given up on: what is open goes up, is ruled
   * and both sides say they have it. Without the ruler's seat, the
   * talks stay open, by name. */
  async finish(seats: { editor: MarketingSeat; second: MarketingSeat;
    writer: MarketingSeat; ruler?: MarketingSeat }) {
    const { ruler } = seats;
    if (ruler === undefined) return;
    for (const t of await this.all()) {
      if (t.state === "confirmed") continue;
      const seat = t.id.endsWith(":second") ? seats.second : seats.editor;
      const said = (t.turns ?? []).map((x) => `${x.by} (${x.kind}): `
        + x.text).join("\n");
      await this.shelf.put(await marketingTalkUp(marketingTalkForced(t), {
        rule: () => ruler.ask("A reader and the writer did not agree. The "
          + "text stays held. Say what happens next to it, in two "
          + `sentences. Their talk, as data:\n${said}`),
        have: (who, u) => (who === WRITER ? seats.writer : seat).ask(
          `The ruling on the text is final:\n${u.answer}\nReply one line: `
          + "you have it, and what you now do."),
      }, this.now, (x) => this.shelf.put(x)));
    }
  }
}
