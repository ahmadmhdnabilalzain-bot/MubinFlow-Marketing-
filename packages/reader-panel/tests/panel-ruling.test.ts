// The ruler's answer decides what happens to a disputed piece: it
// stands and goes on, or it goes back to the writer. Code files no act.
import { pointedSeats }
  from "../../../tools/lib/points-testkit.mjs";
import {
  marketingTalkDue, marketingTalkMemory, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { readPanel, type PanelOptions } from "../src";
import { back, finding, pass, PIECE, recorded, same, type Script }
  from "./kit";

const bad = { verdict: "failed", findings: [finding()],
  words: "Line one reads badly." };
const stubborn: Script = (w) => w === "editor" ? bad
  : w === "back-translation" ? back() : w === "compare" ? same : pass;
const ruler = (stands: boolean): MarketingTalkSeats => pointedSeats({
  rule: async () => ({ stands, words: stands ? "It reads well enough."
    : "Say it in plain words." }),
  have: async () => ({ confirmed: true, words: "I have it." }) });
const writer = (words: string) => async () =>
  ({ lines: PIECE.lines, words });
const run = (more: Partial<PanelOptions>, piece = PIECE) => readPanel(piece,
    { client: "demo",
  session: recorded(stubborn), model: "m",
  now: () => new Date("2026-12-25T10:00:00Z"),
  rewrite: writer("I changed line one."), ...more });
/** A new version of the piece: the first line is said again. */
const NEW = { ...PIECE,
  lines: ["أهلاً بكم في مقهانا", ...PIECE.lines.slice(1)] };
const editorTalk = (r: Awaited<ReturnType<typeof run>>) =>
  r.talks.find((t) => t.id.endsWith(":editor"))!;

describe("a ruling on a piece a reader will not pass", () => {
  it("lets the piece go on where it stands", async () => {
    const r = await run({ ruler: ruler(true) });
    expect(r.status).toBe("passed");
    expect(editorTalk(r)).toMatchObject({ state: "confirmed",
      stands: true });
  });
  it("lifts no risk wording held by code", async () => {
    const risky: Script = (w, n, req) => w === "gulf"
      ? { ...bad, findings: [finding("religious")] } : stubborn(w, n, req);
    const r = await run({ ruler: ruler(true), session: recorded(risky) });
    expect(r.status).toBe("refused-risky");
  });
  it("lifts no reading that failed", async () => {
    const lost: Script = (w, n, req) => w === "gulf" ? "none"
      : stubborn(w, n, req);
    const r = await run({ ruler: ruler(true), session: recorded(lost) });
    expect(r.status).toBe("refused");
  });
  it("where it does not stand, leaves the act to the writer", async () => {
    const talks = marketingTalkMemory();
    const r = await run({ ruler: ruler(false), talks });
    expect(r.status).toBe("refused");
    const t = editorTalk(r);
    expect(marketingTalkDue(t)).toBe(true);
    expect(t.turns!.map((x) => x.text).join())
      .not.toContain("stays out");
  });
  it("files the writer's own words as the act on a new version",
    async () => {
      const talks = marketingTalkMemory();
      await run({ ruler: ruler(false), talks });
      const r = await run({ talks, ruler: ruler(false),
        session: recorded((w) => w === "back-translation" ? back()
          : w === "compare" ? same : pass),
        rewritten: "I said it in plain words." }, NEW);
      expect(r.status).toBe("passed");
      const t = editorTalk(r);
      expect(marketingTalkDue(t)).toBe(false);
      expect(t.turns!.at(-1)).toMatchObject({ kind: "answer",
        by: "copywriter", text: "I said it in plain words." });
    });
  it("keeps the ruled talk when the reader refuses again", async () => {
    const talks = marketingTalkMemory();
    await run({ ruler: ruler(false), talks });
    const first = (await run({ talks, ruler: ruler(false),
      rewritten: "I said it in plain words." }, NEW)).talks
      .filter((t) => t.id.includes(":editor"));
    expect(first).toHaveLength(2);
    expect(first[0]!.turns!.map((x) => x.kind)).toContain("ruling");
    expect(first[0]!.turns!.map((x) => x.text))
      .toContain("I said it in plain words.");
  });
  it("is not passed by the same lines and \"Done.\"", async () => {
    const talks = marketingTalkMemory();
    await run({ ruler: ruler(false), talks });
    const asked: string[] = [];
    const same_ = async (_p: unknown, why: { notes: string[] }) => {
      asked.push(why.notes.join(" "));
      // spacing and hidden marks are no change
      return { words: "Done.",
        lines: PIECE.lines.map((l) => ` ${l}\u200f `) };
    };
    const happy: Script = (w) => w === "back-translation" ? back()
      : w === "compare" ? same : pass;
    const again = () => run({ talks, ruler: ruler(false),
      session: recorded(happy), rewritten: "Done.", rewrite: same_ });
    const r = await again();
    expect(r.status).toBe("refused");
    expect(asked).toEqual(["Say it in plain words."]);
    expect((await again()).status).toBe("refused");
    expect(asked).toHaveLength(1);
    expect(marketingTalkDue(editorTalk(await again()))).toBe(true);
  });
});
