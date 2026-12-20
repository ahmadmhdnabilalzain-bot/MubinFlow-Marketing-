// A chat opens the pool as the door does (LEDGER 4tz): the rules and the
// order steps ride once, in the system text; the first message does not
// carry them again. Chat and seat share one prefix per service.
import test from "node:test";
import assert from "node:assert/strict";
import { chatSession } from "./lib/gen-loop-chat.mjs";
import { loopConfig } from "./lib/gen-loop-config.mjs";
import { assemble } from "./lib/model-door.mjs";
import { estimateSeatUsd } from "./lib/seat-cost.mjs";
import { SERVICES } from "./lib/knowledge-pool.mjs";

const real = { ...loopConfig(), reviewHold: { held: true } };

async function opened(services) {
  let seen;
  const inner = { run: async (r) => {
    seen = r.first;
    r.emit({ kind: "message", text: "hello" });
    return { reason: "finished", costMicros: 0 };
  } };
  const end = await chatSession(inner, { services, config: real })
    .run({ first: "Where is my zip?", emit: () => {} });
  return { first: seen, end };
}

test("a chat's first message does not carry the segments again", async () => {
  for (const s of SERVICES) {
    const { first, end } = await opened([s]);
    assert.ok(first.length < 1500, `${s}: ${first.length} chars`);
    assert.ok(first.endsWith("Where is my zip?"));
    assert.ok(!first.includes("Banned UI"), s);
    const ids = end.loop.pool.segments.map((x) => x.id);
    assert.deepEqual(ids, [`${s}/rules`, `${s}/order-steps`]);
  }
});

test("chat and seat carry one prefix per service, byte for byte", () => {
  for (const s of SERVICES) {
    const chat = assemble("account-manager", undefined, { service: s });
    const seat = assemble("logo-designer", undefined, { service: s });
    const loop = assemble("quality-reviewer", undefined, { service: s });
    assert.equal(chat.prefix, seat.prefix, s);
    assert.equal(loop.prefix, seat.prefix, s);
  }
});

test("a chat opening: cold under 0.75, warm under 0.25, per service", () => {
  for (const s of SERVICES) {
    const k = assemble("account-manager", undefined, { service: s });
    const sys = `${k.prefix}\n${k.tail}`;
    const cold = estimateSeatUsd("sonnet", sys, "Where is my zip?", 0,
      { prefix: k.prefix });
    const warm = estimateSeatUsd("sonnet", sys, "Where is my zip?", 0,
      { prefix: k.prefix, warm: true });
    assert.ok(cold < 0.75, `${s} cold ${cold}`);
    assert.ok(warm < 0.25, `${s} warm ${warm}`);
  }
});
