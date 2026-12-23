// A stored comment id that is not an id of X is never sent.
import { describe, expect, it } from "vitest";
import { memoryLedger } from "../src/ledger";
import { at, CLIENT, healthy, json, link, rig } from "./kit";

describe("a stored comment id", () => {
  it.each(["41/../../users", "41?x=1", ""])(
    "is refused when it is not one: %j", async (bad) => {
      const ledger = memoryLedger(), sent: string[] = [];
      const r = rig([...healthy(), at("POST", "2/tweets", () => {
        sent.push("reply"); return json(201, { data: { id: "51" } });
      }), at("PUT", /hidden$/, () => {
        sent.push("hide"); return json(200, { data: { hidden: true } });
      })], () => ({ ledger }));
      await link(r);
      const id = "7d0a0000-0000-4000-8000-0000000000aa";
      await ledger.put(CLIENT, `conv:${id}`, { shape: "", op: "conv",
        steps: { comment: bad } });
      const cap = r.host.capabilities.worker;
      expect(await r.connector.reply(cap, CLIENT, { idempotencyKey:
        "key-reply-009", platform: "x", conversationId: id,
        words: "Yes." })).toMatchObject({ ok: false, code: "not-found" });
      expect(await r.connector.moderate(cap, CLIENT, { idempotencyKey:
        "key-hide-0009", platform: "x", commentId: id, action: "hide" }))
        .toMatchObject({ ok: false, code: "not-found" });
      expect(sent).toHaveLength(0);
    });
});
