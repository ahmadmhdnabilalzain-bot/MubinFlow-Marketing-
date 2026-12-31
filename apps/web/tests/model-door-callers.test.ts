// No road of the web app calls the model door without a job (4sk). Every
// file that reaches the door and every seat it hands out is named here
// with where its job comes from; a new one fails until it is named.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const SRC = path.join(ROOT, "apps/web/src");
const code = (file: string) => readFileSync(path.join(ROOT, file), "utf8")
  .split("\n").filter((l) => !/^\s*(\/\/|\/?\*)/.test(l)).join("\n");
const files = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f)).map((f) => `apps/web/src/${f}`);

/** The files that may reach the door itself. */
const DOOR = /claude-ask\.mjs|\bsdkSession\b|\bsdkSee\b|\bclaudeAsk\b/;
const DOORS = ["apps/web/src/server/chat-people.ts",
  "apps/web/src/server/chat-presence.ts"];

const S = "apps/web/src/server/";
/** Each seat: who takes it, and the words that give its job there. */
const SEATS: Record<string, [string, string, RegExp]> = {
  runnerChatPeople: ["chat.ts", "chat.ts", /underChat\(a, async/],
  runnerSheetAsk: ["chat.ts", "chat.ts", /underChat\(a, async/],
  runnerAdjustAgentOf: ["job-change.ts", "job-change.ts", /asJobCall\(/],
  runnerSceneAgentOf: ["job-change.ts", "job-change.ts", /asJobCall\(/],
  runnerScopeJudgeOf: ["scope-guard.ts", "scope-guard.ts", /asJobCall\(/],
  runnerConceptAgentOf: ["concept-say.ts", "concept-say.ts",
    /withUsage\(\{ job, step: "concept-chat"/],
  // the consent reader names the intake job itself where none is named
  runnerSecondSeatOf: ["second-seat.ts",
    "../../../../packages/runner/src/consent-reader.ts",
    /marketingIntakeJob\(i\.client\)/],
  judgePresence: ["chat-desk-host.ts", "chat-presence.ts",
    /job: `INT-presence-/],
};

describe("the web app's roads to the model door", () => {
  it("reaches the door in the named files only", () => {
    expect(files.filter((f) => DOOR.test(code(f))).sort()).toEqual(DOORS);
  });

  it("names every seat those files hand out", () => {
    const made = DOORS.flatMap((f) => [...code(f).matchAll(
      /^export (?:async )?(?:function|const) (\w+)/gm)].map((m) => m[1]!))
      .filter((n) => n !== "CHAT_LIMITS");
    expect(made.sort()).toEqual(Object.keys(SEATS).sort());
  });

  it.each(Object.entries(SEATS))("%s is taken where its job is given",
    (name, [taker, proof, gives]) => {
      const takers = files.filter((f) => !DOORS.includes(f)
        && new RegExp(`\\b${name}\\b`).test(code(f)));
      expect(takers).toEqual([S + taker]);
      expect(code(path.join(S, proof))).toMatch(gives);
    });
});
