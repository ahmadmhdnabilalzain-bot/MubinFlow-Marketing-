// A regulated client's script, a logo's rounds for each piece, and the
// quiet limit of the support drafter.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { mayAsk, type LogoEvent } from "../src/logo-order";
import { claudeSeatDrafter } from "../src/support-draft";
import { quietMs } from "../../../tools/lib/seat-silence.mjs";
import { MIX1, monthRig } from "./social-month-kit";

// a client who has bought nothing
const bare = { list: async () => ({ ok: true, records: [] }) } as never;

describe("a regulated client's script", () => {
  const rig = () => monthRig({ mix: MIX1, firstDay: "2026-12-28",
    plan: true, regulated: true });

  it("is never approved by silence: it is asked for again", async () => {
    const r = rig();
    await r.tick();
    r.hours(48); await r.tick();
    r.hours(200); await r.tick();
    const st = (await r.state())!;
    expect(st.pieces.filter((p) => p.scripting)
      .map((p) => p.scripting!.status)).toEqual(Array(6).fill("open"));
    expect(r.calls.video).toEqual([]);
    const keys = await r.keys();
    expect(keys).not.toContain("scripts/closed");
    expect(keys.filter((k) => k.endsWith("p9/script-reminder")))
      .toHaveLength(1);
  });

  it("is never announced as approved by silence", async () => {
    const r = rig();
    await r.tick();
    const said = (await r.msgs()).map((m) => m.en).join(" ");
    expect(said).not.toMatch(/approved as written/);
    expect(said).toMatch(/Nothing is made until you approve it/);
  });

  it("is made once the client approves it", async () => {
    const r = rig();
    await r.tick();
    r.hours(60); await r.tick();
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    r.hours(1); await r.tick();
    expect(r.calls.video).toEqual(["p9"]);
  });
});

describe("rounds of changes on a logo", () => {
  const at = "2026-12-21T08:00:00Z";
  const asked = (piece: string): LogoEvent =>
    ({ kind: "revision-asked", matter: "taste", piece, at });
  const paid: LogoEvent[] = [{ kind: "paid" }, asked("logo"),
    asked("logo")];

  it("are counted for each piece", () => {
    const ask = (p: string) => mayAsk(paid, at, "revision-taste",
      p);
    expect(ask("logo")).toMatchObject({ code: "no-more-rounds" });
    expect(ask("stamp")).toEqual({ ok: true });
  });
});

describe("the support drafter", () => {
  it("ends a process that does not answer, and its children", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "drafter-"));
    mkdirSync(path.join(root, "tools"));
    writeFileSync(path.join(root, "tools/claude-seat.mjs"),
      "import { spawn } from 'node:child_process';\n"
      + "spawn('sleep', ['30'], { stdio: 'inherit' });\n"
      + "setInterval(() => {}, 1000);\n");
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let done = false;
    const got = claudeSeatDrafter(root, root, bare, "INT-t")({ seat:
      "account-manager", matter: "other", topic: "other", lang: "en",
      message: "hello", round: 1 } as never)
      .then(() => null, (e: unknown) => e)
      .finally(() => { done = true; });
    await vi.advanceTimersByTimeAsync(quietMs() - 1_000);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(2_000);
    vi.useRealTimers();
    // a hung seat has given no answer: thrown on as silence
    expect(await got).toMatchObject({ noAnswer: true,
      message: expect.stringContaining("no sign of life") });
  }, 8000);
});
