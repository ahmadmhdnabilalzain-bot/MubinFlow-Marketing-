// Each agent on org.json, through the real tool host: it opens a talk,
// reads it and closes it, and it answers one opened to it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CLIENT, m2aRig, runFor } from "./m2a-kit";
import { answer, call, close, talkOf } from "./talk-kit";

const ROSTER = (JSON.parse(readFileSync(new URL(
  "../../../../../org/org.json", import.meta.url), "utf8")) as {
  agents: { id: string }[] }).agents.map((a) => a.id);

describe("talking, for every agent of the roster", () => {
  it.each(ROSTER)("%s opens, reads, closes and answers", async (agent) => {
    const other = agent === "copywriter" ? "project-manager" : "copywriter";
    for (const [from, to] of [[agent, other], [other, agent]] as const) {
      const r = await m2aRig();
      const h = await runFor(r, from, "start", "copy-deliverable");
      const opened = await call(h.host, "consult",
        { to, question: "Which tone?" });
      expect(opened.ok, opened.message).toBe(true);
      const id = opened.output.consult as string;
      const a = await answer(r, id, to, "Warm.");
      expect(a.ok, a.message).toBe(true);
      const read = await call(h.host, "talk_read", { talk: id });
      expect(read.ok, read.message).toBe(true);
      const c = await close(r, id, from, true);
      expect(c.ok, c.message).toBe(true);
      expect((await talkOf(r, id)).state).toBe("confirmed");
    }
  });
});
