// Share D of the talk rule: the team queue. A talk ends only on the
// raiser's own confirmation; until then the order is not delivered.
import { describe, expect, it } from "vitest";
import type { MarketingTalk } from "@payroll/engine/marketing";
import {
  marketingMemoryStore, marketingTalkHold,
  marketingTeamTalkId, marketingTeamTalkOpen, marketingTeamTalkRun,
  type MarketingTeamSeats,
} from "../../../src/marketing";
<<<<<<< HEAD
import {
  checkerOn, floorRoot, goodDraft, onceRefusing, haveAll, rulerOn, studyOf,
  verdicts, writerOn,
} from "../floor-guide-kit";
||||||| merged common ancestors
import {
  checkerOn, floorRoot, goodDraft, onceRefusing, rulerOn, studyOf,
  verdicts, writerOn,
} from "../floor-guide-kit";
=======
>>>>>>> origin/claude/w-fourth-join

const NOW = () => "2026-12-25T08:00:00Z";
const kinds = (t: MarketingTalk) => t.turns!.map((x) => `${x.by}:${x.kind}`);
<<<<<<< HEAD
const draftOf = (root: string) =>
  JSON.stringify(goodDraft(studyOf(root).sites));
const VAGUE = "vague: it names no number a gate can read";

describe("floor-guide: the checker ends its own refusal", () => {
  it("writes nothing while its refusal is open, and names the talk",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      let checks = 0;
      const out = await marketingFloorGuidelines({ root, now: NOW,
        writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn((_, k) => (checks += 1) > 1
          ? new Error("relay down") : verdicts(k.prompt,
            { "general-speed": VAGUE })) });
      expect(out.status).toBe("held");
      expect(written(root)).toBe(false);
      if (out.status !== "held") return;
      expect(out.why).toContain("talks still open: general-speed (");
      expect(out.why).toContain("creative-director with web-developer");
      expect(out.talks[0]!.state).not.toBe("confirmed");
    });
  it("ends on the checker's verdict on the revision, by no one else",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const out = await marketingFloorGuidelines({ root, now: NOW,
        writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn(onceRefusing({ "general-speed": VAGUE })) });
      expect(out.status).toBe("accepted");
      expect(written(root)).toBe(true);
      expect(kinds(out.talks[0]!)).toEqual(["creative-director:ask",
        "web-developer:answer", "creative-director:confirm"]);
    });
  it("takes the third refusal up, and both seats have the ruling",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const ruler = rulerOn();
      const out = await marketingFloorGuidelines({ root, now: NOW, ruler,
        writer: writerOn(() => d),
        checker: checkerOn((_, k) => verdicts(k.prompt,
          { "general-speed": VAGUE })) });
      expect(out.status).toBe("accepted");
      expect(ruler.calls).toHaveLength(1);
      expect(kinds(out.talks[0]!).slice(-3)).toEqual([
        "managing-director:ruling", "creative-director:confirm",
        "web-developer:confirm"]);
    });
  it("acts on a ruling that drops the guideline by the drop",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const out = await marketingFloorGuidelines({ root, now: NOW,
        ruler: rulerOn(() => false), writer: writerOn(() => d),
        checker: checkerOn((_, k) => verdicts(k.prompt,
          { "general-speed": VAGUE })) });
      const t = out.talks[0]!;
      expect(t.stands).toBe(false);
      expect(t.acted).toBeDefined();
      expect(t.turns!.at(-1)).toMatchObject({ kind: "event",
        text: "The guideline was dropped from the draft." });
    });
  it.each(["writer", "checker"])("takes the %s's no as a no",
    async (which) => {
      const root = floorRoot();
      const d = draftOf(root);
      const w = writerOn(() => d);
      const checker = checkerOn((_, k) =>
        verdicts(k.prompt, { "general-speed": VAGUE }));
      const no = which === "writer" ? w : checker;
      const ask = no.ask.bind(no);
      no.ask = async (a) => a.prompt.startsWith("RULINGS:")
        ? { costUsd: 0,
          text: haveAll(a.prompt).replaceAll("true", "false") } : ask(a);
      const out = await marketingFloorGuidelines({ root, now: NOW,
        writer: w, ruler: rulerOn(), checker });
      expect(out.status).toBe("held");
      expect(written(root)).toBe(false);
      expect(out.talks[0]!.state).not.toBe("confirmed");
    });
  it("holds a run whose seat will not confirm the ruling", async () => {
    const root = floorRoot();
    const d = draftOf(root);
    const w = writerOn(() => d);
    const ask = w.ask.bind(w);
    w.ask = async (a) => a.prompt.startsWith("RULINGS:")
      ? { text: "{}", costUsd: 0 } : ask(a);
    const out = await marketingFloorGuidelines({ root, now: NOW,
      writer: w, ruler: rulerOn(),
      checker: checkerOn((_, k) => verdicts(k.prompt,
        { "general-speed": VAGUE })) });
    expect(out.status).toBe("held");
    expect(written(root)).toBe(false);
  });
  it("is taken up again from the kept answers after a lost call",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const parts = mkdtempSync(path.join(tmpdir(), "floor-talks-"));
      const c = onceRefusing({ "general-speed": VAGUE });
      let n = 0;
      let down = true;
      const run = () => marketingFloorGuidelines({ root, now: NOW,
        partsDir: parts, writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn((k, q) => down && (n += 1) > 1
          ? new Error("relay down") : c(k, q)) });
      expect((await run()).status).toBe("held");
      const kept = JSON.parse(readFileSync(path.join(parts, "talks.json"),
        "utf8")) as MarketingTalk[];
      expect(kept.map((t) => t.id)).toEqual(["general-speed"]);
      down = false;
      const again = await run();
      expect(again.status).toBe("accepted");
      expect(again.talks[0]!.state).toBe("confirmed");
    });
});
||||||| merged common ancestors
const draftOf = (root: string) =>
  JSON.stringify(goodDraft(studyOf(root).sites));
const VAGUE = "vague: it names no number a gate can read";

describe("floor-guide: the checker ends its own refusal", () => {
  it("writes nothing while its refusal is open, and names the talk",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      let checks = 0;
      const out = await marketingFloorGuidelines({ root, now: NOW,
        writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn((_, k) => (checks += 1) > 1
          ? new Error("relay down") : verdicts(k.prompt,
            { "general-speed": VAGUE })) });
      expect(out.status).toBe("held");
      expect(written(root)).toBe(false);
      if (out.status !== "held") return;
      expect(out.why).toContain("talks still open: general-speed (");
      expect(out.why).toContain("creative-director with web-developer");
      expect(out.talks[0]!.state).not.toBe("confirmed");
    });
  it("ends on the checker's verdict on the revision, by no one else",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const out = await marketingFloorGuidelines({ root, now: NOW,
        writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn(onceRefusing({ "general-speed": VAGUE })) });
      expect(out.status).toBe("accepted");
      expect(written(root)).toBe(true);
      expect(kinds(out.talks[0]!)).toEqual(["creative-director:ask",
        "web-developer:answer", "creative-director:confirm"]);
    });
  it("takes the third refusal up, and both seats have the ruling",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const ruler = rulerOn();
      const out = await marketingFloorGuidelines({ root, now: NOW, ruler,
        writer: writerOn(() => d),
        checker: checkerOn((_, k) => verdicts(k.prompt,
          { "general-speed": VAGUE })) });
      expect(out.status).toBe("accepted");
      expect(ruler.calls).toHaveLength(1);
      expect(kinds(out.talks[0]!).slice(-3)).toEqual([
        "managing-director:ruling", "creative-director:confirm",
        "web-developer:confirm"]);
    });
  it("holds a run whose seat will not confirm the ruling", async () => {
    const root = floorRoot();
    const d = draftOf(root);
    const w = writerOn(() => d);
    const ask = w.ask.bind(w);
    w.ask = async (a) => a.prompt.startsWith("RULINGS:")
      ? { text: "{}", costUsd: 0 } : ask(a);
    const out = await marketingFloorGuidelines({ root, now: NOW,
      writer: w, ruler: rulerOn(),
      checker: checkerOn((_, k) => verdicts(k.prompt,
        { "general-speed": VAGUE })) });
    expect(out.status).toBe("held");
    expect(written(root)).toBe(false);
  });
  it("is taken up again from the kept answers after a lost call",
    async () => {
      const root = floorRoot();
      const d = draftOf(root);
      const parts = mkdtempSync(path.join(tmpdir(), "floor-talks-"));
      const c = onceRefusing({ "general-speed": VAGUE });
      let n = 0;
      let down = true;
      const run = () => marketingFloorGuidelines({ root, now: NOW,
        partsDir: parts, writer: writerOn(() => d), ruler: rulerOn(),
        checker: checkerOn((k, q) => down && (n += 1) > 1
          ? new Error("relay down") : c(k, q)) });
      expect((await run()).status).toBe("held");
      const kept = JSON.parse(readFileSync(path.join(parts, "talks.json"),
        "utf8")) as MarketingTalk[];
      expect(kept.map((t) => t.id)).toEqual(["general-speed"]);
      down = false;
      const again = await run();
      expect(again.status).toBe("accepted");
      expect(again.talks[0]!.state).toBe("confirmed");
    });
});
=======
>>>>>>> origin/claude/w-fourth-join

const CLIENT = "cafe";
const open = (store: ReturnType<typeof marketingMemoryStore>) =>
  marketingTeamTalkOpen(store, { client: CLIENT, key: "cafe/launch/J1",
    filed: NOW(), raiser: "operations-manager",
    decider: "account-manager", matter: "launch-stuck: it failed",
    words: "the record shows it", fact: "the launch is tried again",
    now: NOW() });
const ID = marketingTeamTalkId(CLIENT, "cafe/launch/J1", NOW());
const talk = async (s: ReturnType<typeof marketingMemoryStore>) => {
  const t = await s.get(CLIENT, "consult", ID);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
/** Seats that say `settled`, and note who was asked for what. */
const seats = (settled: boolean | null, asked: string[] = []):
  MarketingTeamSeats => ({
  async decide(_t, seat) {
    asked.push(`decide:${seat}`);
    return { words: "again", stands: true };
  },
  async confirm(_t, seat) {
    asked.push(`confirm:${seat}`);
    return settled === null ? null : { settled, words: "as I see it" };
  } });
const run = (s: ReturnType<typeof marketingMemoryStore>,
  t: MarketingTeamSeats) => marketingTeamTalkRun(s, CLIENT, t, NOW());

describe("team-queue: the raiser confirms the decision", () => {
  it("holds delivery until the raiser's own confirmation", async () => {
    const s = marketingMemoryStore();
    expect(await open(s)).toBe(true);
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    const asked: string[] = [];
    await run(s, seats(true, asked));
    expect(asked).toEqual(["confirm:operations-manager"]);
    expect(kinds(await talk(s))).toEqual(["account-manager:event",
      "account-manager:answer", "account-manager:event",
      "operations-manager:confirm"]);
    expect(await marketingTalkHold(s, CLIENT)).toBeNull();
  });
  it("asks the decider again, and takes the third round up", async () => {
    const s = marketingMemoryStore();
    await open(s);
    const asked: string[] = [];
    let ruled = false;
    await run(s, { ...seats(false, asked),
      // no word on the ruling yet
      async confirm(t) {
        return t.ruler ? null : { settled: false, words: "as I see it" };
      },
      async decide(t, seat) {
        asked.push(`decide:${seat}`);
        ruled ||= t.ruler !== undefined;
        return { words: "again", stands: true };
      } });
    let t = await talk(s);
    expect(ruled).toBe(true);
    expect(t.ruler).toBe("managing-director");
    // ruled: the matter is not reopened, and silence confirms nothing
    expect(t.state).toBe("answered");
    await run(s, seats(true));
    t = await talk(s);
    expect(t.state).toBe("confirmed");
    expect(kinds(t).filter((k) => !k.endsWith(":event")).slice(-3))
      .toEqual(["managing-director:ruling",
      "operations-manager:confirm", "account-manager:confirm"]);
    expect(asked.filter((a) => a === "decide:account-manager"))
      .toHaveLength(2);
  });
  it("is taken up again when the seat gave nothing", async () => {
    const s = marketingMemoryStore();
    await open(s);
    await run(s, seats(null));
    expect((await talk(s)).state).toBe("answered");
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    await run(s, seats(true));
    expect((await talk(s)).state).toBe("confirmed");
  });
  it("opens one talk for one filing, whatever the turn", async () => {
    const s = marketingMemoryStore();
    await open(s);
    await run(s, seats(true));
    await open(s);
    expect((await talk(s)).state).toBe("confirmed");
  });
});

