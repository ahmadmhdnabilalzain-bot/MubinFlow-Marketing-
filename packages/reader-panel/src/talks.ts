// The talks of the reader panel (channel `reader-panel`): a reader who
// fails a piece opens a talk with the writer; the rewrite answers it;
// only that reader's next reading confirms it. The third failed
// reading, or a piece given up on, goes to the manager above both,
// whose ruling both sides confirm.
import {
  marketingTalkForced, marketingTalkHeld, marketingTalkUp,
  marketingTalkVerdict, type MarketingTalk, type MarketingTalkSeats,
  type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import type { ReaderId, ReadingRecord } from "./types";

const WRITER = "copywriter";
/** The agent each reader is; the back translation is the editor's. */
export const PANEL_READER_AGENT: Record<ReaderId, string> = {
  editor: "arabic-editor", gulf: "gulf-reader",
  "back-translation": "arabic-editor",
};
const READING: ReaderId[] = ["editor", "gulf", "back-translation"];

/** What one reader still finds open, or null; undefined when the
 * reading failed and so says nothing. */
function openOf(id: ReaderId, r: ReadingRecord | undefined,
  drift: boolean): string | null | undefined {
  if (r === undefined || !r.ok) return undefined;
  const bad = r.verdict !== "passed" || (id === "back-translation" && drift);
  if (!bad) return null;
  return r.findings.map((f) => `line ${f.line}: ${f.problem}`).join("; ")
    || (drift ? "the meaning drifted" : `verdict ${r.verdict}`);
}

export class PanelTalks {
  private readonly ids = new Set<string>();

  constructor(private readonly shelf: MarketingTalkShelf,
    private readonly piece: string) {}

  private id(r: ReaderId) {
    return `panel:${this.piece.slice(0, 80)}:${r}`;
  }

  async all(): Promise<MarketingTalk[]> {
    const got = await Promise.all(READING.map((r) =>
      this.shelf.get(this.id(r))));
    return got.filter((t): t is MarketingTalk => t !== undefined);
  }

  async held(): Promise<string | null> {
    return marketingTalkHeld(await this.all());
  }

  /** One round's readings. With no writer a refusal opens no talk:
   * there is no one to answer it; an open one is still judged. */
  async read(final: ReadingRecord[], drift: boolean, o: { writer: boolean;
    rewritten: boolean; at: string }) {
    for (const r of READING) {
      const id = this.id(r);
      const was = await this.shelf.get(id);
      // with no writer there is no one to answer: none is opened, and
      // one already ended is not opened again
      if (!o.writer && (was === undefined || was.state === "confirmed")) {
        continue;
      }
      const rec = final.find((x) => x.reader === r);
      const open = openOf(r, rec, drift);
      if (open === undefined) continue;
      const t = marketingTalkVerdict(was, { id, client: "mubinflow-arabic",
        channel: "reader-panel", opener: PANEL_READER_AGENT[r],
        answerer: WRITER, open, at: o.at,
        // a talk a stopped run left open: the piece now read is the answer
        ...(o.rewritten ? { mended: "I rewrote the piece" }
          : was?.state === "open" ? { mended: "the piece as it stands" }
            : {}) });
      if (t) await this.shelf.put(t);
    }
  }

  /** A talk that went up and was not finished. */
  async wentUp(): Promise<boolean> {
    return (await this.all()).some((t) => t.ruler !== undefined
      && t.state !== "confirmed");
  }

  /** A piece given up on: what is open goes up and is ruled. */
  async finish(seats: MarketingTalkSeats | undefined, now: () => string) {
    if (seats === undefined) return;
    for (const t of await this.all()) {
      if (t.state === "confirmed") continue;
      await this.shelf.put(await marketingTalkUp(marketingTalkForced(t),
        seats, now, (x) => this.shelf.put(x)));
    }
  }
}
