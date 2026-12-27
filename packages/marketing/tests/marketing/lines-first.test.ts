// A client's words are on file before anything reads them: a run that
// dies on a message leaves it there, and the clock can recover it.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustChat, marketingConceptChat, marketingIntakeChat,
} from "../../src/marketing";
import {
  marketingSceneChat, marketingSceneStateStore,
} from "../../src/marketing/services/scene-chat";
import { marketingEditorSchema } from "../../../site-editor/src/schema";
import { adjustWorld } from "./lines-first-rig";
import { CLIENT, verdicts, YES } from "./services/intake-chat-kit";
import { t9Rig } from "./services/t9-kit";

const WORDS = "leave my daughter out of this";
const hang = () => new Promise<never>(() => {});

describe("the line is saved before it is read", () => {
  it("adjust chat", async () => {
    const w = await adjustWorld();
    void marketingAdjustChat({ ports: w.ports, agent: hang })
      .reply(w.client, w.job, WORDS, w.me);
    await expect(w.until("adjust-chat", WORDS)).resolves.toBeUndefined();
  });

  it("concept chat", async () => {
    const w = await adjustWorld();
    void marketingConceptChat({ ports: w.ports, agent: hang })
      .reply(w.client, w.job, WORDS, w.me, { concepts: [], setsMade: 0 });
    await expect(w.until("concept-chat", WORDS)).resolves.toBeUndefined();
  });

  it("scene chat", async () => {
    const w = await adjustWorld();
    void marketingSceneChat({ ports: w.ports, agent: hang,
      schema: marketingEditorSchema("beams" as never),
      state: marketingSceneStateStore(w.ports.store) })
      .reply(w.client, w.job, WORDS, w.me);
    await expect(w.until("scene-chat", WORDS)).resolves.toBeUndefined();
  });

  it("intake chat", async () => {
    const r = await t9Rig({});
    let turns = 0;
    const chat = marketingIntakeChat({ ports: r.ports,
      agent: async () => turns++ ? hang() : { say: "Hello." },
      reviewer: verdicts(YES).reviewer });
    await chat.start({ client: CLIENT, order: "o1", service: "website" });
    void chat.reply(CLIENT, WORDS);
    let seen = false;
    for (let n = 0; n < 200 && !seen; n++) {
      const got = await chat.state(CLIENT);
      seen = got.ok && got.record.turns.some((x) => x.text === WORDS);
      await new Promise((done) => setTimeout(done, 10));
    }
    expect(seen).toBe(true);
  });
});
