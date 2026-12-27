// Words pasted from a document carry tabs and carriage returns: every
// chat door takes them, with the client's words otherwise as typed.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustChat, marketingConceptChat, marketingHeardWords,
  marketingIntakeChat,
} from "../../src/marketing";
import {
  marketingSceneChat, marketingSceneStateStore,
} from "../../src/marketing/services/scene-chat";
import { marketingEditorSchema } from "../../../site-editor/src/schema";
import { adjustWorld } from "./lines-first-rig";
import { CLIENT, verdicts, YES } from "./services/intake-chat-kit";
import { t9Rig } from "./services/t9-kit";

const PASTED = "Price list\tcakes\r\nPlease keep\rmy daughter out";
const WORDS = /Price list cakes\s+Please keep\s+my daughter out/;
const stop = async () => { throw new Error("no agent here"); };
const theirs = (turns: readonly { from: string; text: string }[]) =>
  turns.filter((t) => t.from === "client").map((t) => t.text).join(" ");

describe("pasted words", () => {
  it.each(["adjust", "concept", "scene"])("%s chat", async (door) => {
    const w = await adjustWorld();
    const ports = w.ports;
    if (door === "adjust") {
      await marketingAdjustChat({ ports, agent: stop })
        .reply(w.client, w.job, PASTED, w.me);
    } else if (door === "concept") {
      await marketingConceptChat({ ports, agent: stop })
        .reply(w.client, w.job, PASTED, w.me,
          { concepts: [], setsMade: 0 });
    } else {
      await marketingSceneChat({ ports, agent: stop,
        schema: marketingEditorSchema("beams" as never),
        state: marketingSceneStateStore(ports.store) })
        .reply(w.client, w.job, PASTED, w.me);
    }
    const got = await ports.store.get(w.client, `${door}-chat` as
      "adjust-chat", w.job);
    expect(got.ok && theirs(got.record.turns)).toMatch(WORDS);
  });

  it("intake chat: a reply and the words with a file", async () => {
    const r = await t9Rig({});
    const chat = marketingIntakeChat({ ports: r.ports,
      agent: async () => ({ say: "Noted." }),
      reviewer: verdicts(YES).reviewer });
    await chat.start({ client: CLIENT, order: "o1", service: "website" });
    expect((await chat.reply(CLIENT, PASTED)).ok).toBe(true);
    expect((await chat.upload(CLIENT, [{ name: "a.txt",
      bytes: new Uint8Array([97]) }], PASTED)).ok).toBe(true);
    const got = await chat.state(CLIENT);
    expect(got.ok && theirs(got.record.turns)).toMatch(WORDS);
  });

  it("words typed on a page", async () => {
    const r = await t9Rig({});
    await marketingHeardWords({ ...r.ports }, CLIENT, "page/talk",
      "2026-12-20T06:00:00.000Z", PASTED);
    const kept = await r.ports.store.list(CLIENT, "consent-read");
    expect(kept.ok && kept.records[0]?.record.words).toMatch(WORDS);
  });
});
