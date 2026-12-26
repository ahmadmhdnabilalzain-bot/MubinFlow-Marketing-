// The talks of the reader panel (channel `reader-panel`): a reader who
// fails a piece opens a talk with the writer; the writer's own words
// with its rewrite answer it;
// only that reader's next reading confirms it. The third failed
// reading, or a piece given up on, goes to the manager above both,
// whose ruling both sides confirm. A ruling that the piece stands lifts
// that reader's refusal; one that it does not is acted on by the writer,
// in its own words with the new version. Code files no act.
import {
  marketingTalkActed, marketingTalkDue,
  marketingTalkForced, marketingTalkHeld, marketingTalkLine,
  marketingTalkMended, marketingTalkNextId,
  marketingTalkUp, marketingTalkVerdict, type MarketingTalk,
  type MarketingTalkSeats, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import { createHash } from "node:crypto";
import type { ReaderId, ReadingRecord } from "./types";

const WRITER = "copywriter";
const RULED = "Ruled on lines: ";
const AGAIN = "Asked once more on the ruling.";
/** The agent each reader is; the back translation is the editor's. */
export const PANEL_READER_AGENT: Record<ReaderId, string> = {
  editor: "arabic-editor", gulf: "gulf-reader",
  "back-translation": "arabic-editor",
};
const READING: ReaderId[] = ["editor", "gulf", "back-translation"];

/** What one reader still finds open, in its own words, or null; with it
 * what the code made of the reading, filed as an event. Undefined when
 * the reading failed and so says nothing. */
function openOf(id: ReaderId, r: ReadingRecord | undefined,
  drift: boolean): { open: string | null; found?: string } | undefined {
  if (r === undefined || !r.ok) return undefined;
  const bad = r.verdict !== "passed" || (id === "back-translation" && drift);
  if (!bad) return { open: null };
  return { open: r.words ?? "",
    found: r.findings.map((f) => `line ${f.line}: ${f.problem}`).join("; ")
      || (drift ? "the meaning drifted" : `verdict ${r.verdict}`) };
}

/** The lines as one short mark. Spacing and marks nobody sees are no
 * change. */
const markOf = (lines: readonly string[]) => createHash("sha256")
  .update(lines.map((l) => l.normalize("NFKC")
    .replace(/[\p{Cf}\u0640]/gu, "").replace(/\s+/g, " ").trim())
    .join("\n")).digest("hex");

const note = (t: MarketingTalk, text: string, at: string): MarketingTalk =>
  ({ ...t, turns: [...t.turns, { by: WRITER, kind: "event", text, at }] });

/** A ruled change still owed on exactly the lines that were ruled on. */
const unchanged = (t: MarketingTalk, lines: readonly string[]) =>
  marketingTalkDue(t)
  && t.turns.filter((x) => x.text.startsWith(RULED)).at(-1)?.text
    === RULED + markOf(lines);

export class PanelTalks {
  private readonly ids = new Set<string>();

  constructor(private readonly shelf: MarketingTalkShelf,
    private readonly piece: string) {}

  private id(r: ReaderId) {
    return `panel:${this.piece.slice(0, 80)}:${r}`;
  }

  async all(): Promise<MarketingTalk[]> {
    const got = await Promise.all(READING.map((r) =>
      marketingTalkLine(this.shelf, this.id(r))));
    return got.flat();
  }

  async held(): Promise<string | null> {
    return marketingTalkHeld(await this.all());
  }

  /** The rulings to put to the writer once more: it has answered them
   * with the same lines, and was not yet asked again. */
  async owedAgain(lines: readonly string[], at: string) {
    const rulings: string[] = [];
    for (const t of await this.all()) {
      if (!unchanged(t, lines)
        || t.turns.some((x) => x.text === AGAIN)) continue;
      await this.shelf.put(note(t, AGAIN, at));
      rulings.push(t.answer!);
    }
    return [...new Set(rulings)];
  }

  /** The writer's own words with its rewrite, to every open talk, and
   * as its act on every ruling that waits for one. The lines it was
   * ruled on, sent back, are no act: the talk stays held. */
  async answer(words: string, at: string, lines: readonly string[]) {
    for (const t of await this.all()) {
      if (unchanged(t, lines)) continue;
      if (marketingTalkDue(t)) {
        const m = marketingTalkActed(t, { words }, at);
        if (!m.ok) throw new Error(m.why);
        await this.shelf.put(m.talk);
      } else if (t.state === "open") {
        await this.shelf.put(marketingTalkMended(t, words, at));
      }
    }
  }

  /** One round's readings. With no writer a refusal opens no talk:
   * there is no one to answer it; an open one is still judged. */
  async read(final: ReadingRecord[], drift: boolean, o: { writer: boolean;
    at: string }) {
    for (const r of READING) {
      const line = await marketingTalkLine(this.shelf, this.id(r));
      const id = marketingTalkNextId(line, this.id(r));
      const was = line.at(-1);
      // with no writer there is no one to answer: none is opened, and
      // one already ended is not opened again
      if (!o.writer && (was === undefined || was.state === "confirmed")) {
        continue;
      }
      const rec = final.find((x) => x.reader === r);
      const found = openOf(r, rec, drift);
      if (found === undefined) continue;
      const t = marketingTalkVerdict(was, { id, client: "mubinflow-arabic",
        channel: "reader-panel", opener: PANEL_READER_AGENT[r],
        answerer: WRITER, ...found, words: rec?.words, at: o.at });
      if (t) await this.shelf.put(t);
    }
  }

  /** A piece given up on: what is open goes up and is ruled. Gives the
   * readers whose refusal the ruler says the piece stands against. */
  async finish(seats: MarketingTalkSeats | undefined,
    now: () => string,
    lines: readonly string[]): Promise<Set<ReaderId>> {
    const lifted = new Set<ReaderId>();
    if (seats === undefined) return lifted;
    for (const t of await this.all()) {
      if (t.state === "confirmed") continue;
      const up = await marketingTalkUp(marketingTalkForced(t), seats, now,
        (x) => this.shelf.put(x));
      await this.shelf.put(marketingTalkDue(up)
        ? note(up, RULED + markOf(lines), now()) : up);
      if (up.state !== "confirmed" || up.stands !== true) continue;
      for (const r of READING) {
        if (up.id.startsWith(this.id(r))) lifted.add(r);
      }
    }
    return lifted;
  }
}

/** Whether rulings lift all that holds this round: only a reader's own
 * refusal can be lifted, never a reading that did not happen. */
export function lifts(final: ReadingRecord[], drift: boolean,
  lifted: Set<ReaderId>): boolean {
  if (!final.every((x) => x.ok)
    || !final.some((x) => x.reader === "compare")) return false;
  return READING.every((r) => {
    const found = openOf(r, final.find((x) => x.reader === r), drift);
    return found !== undefined && (found.open === null || lifted.has(r));
  });
}
