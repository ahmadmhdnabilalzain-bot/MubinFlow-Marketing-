// Cold review of the joined limit work (LEDGER 4za): the scene chat
// keeps the client's and the agent's words whole, over several turns.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../src/marketing";
import {
  marketingSceneChat, marketingSceneStateMemory, type SceneAgentTurn,
} from "../../src/marketing/services/scene-chat";
import { marketingEditorSchema } from "../../../site-editor/src/schema";

const FILLER = "word ";
/** Longer than one turn of a record holds. */
const PAST = 9000;
const long = (end: string) =>
  `${FILLER.repeat(Math.ceil(PAST / FILLER.length))}${end}`;

const say = async (words: string, turn: SceneAgentTurn) => {
  const state = marketingSceneStateMemory();
  const chat = marketingSceneChat({
    ports: { store: marketingMemoryStore(), clock: { now: async () => ({
      ok: true as const, instant: "2026-12-20T09:00:00.000Z" }) } } as never,
    agent: async () => turn,
    schema: marketingEditorSchema("beams" as never), state });
  const answer = await chat.reply("demo-cafe", "J-1", words,
    { kind: "client", id: "owner" });
  const kept = await state.get("demo-cafe", "J-1");
  const of = (from: string) => (kept?.turns ?? [])
    .filter((t) => t.from === from).map((t) => t.text).join(" ");
  return { answer, client: of("client"), agent: of("agent") };
};

describe("the scene chat keeps every word", () => {
  it("of a long client message and a long answer", async () => {
    const r = await say(long("CLIENT-END"),
      { say: long("AGENT-END"), kind: "fact", fact: "Open 9 to 6" });
    expect(r.client).toContain("CLIENT-END");
    expect(r.agent).toContain("AGENT-END");
  });
});
