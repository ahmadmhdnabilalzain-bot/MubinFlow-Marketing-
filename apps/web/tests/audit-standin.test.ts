// The recorded chat stand-in still takes a walk to the signed intake.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_FIELDS } from "@payroll/contract";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { chatAct, chatView } from "../src/server/chat-run";
import { chatStandIn } from "../src/server/chat-standin";
import { STORY } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const C = "demo-bakery";

describe("the chat stand-in", () => {
  it.each(Object.keys(MARKETING_INTAKE_FIELDS))("%s", async (service) => {
    const ports = marketingMemoryHost({
      start: "2026-12-16T09:00:00.000Z" }).ports;
    const who = chatStandIn({ MARKETING_CHAT_STANDIN: "1",
      MARKETING_DEV_SIGNIN: "1" })!;
    const start = await chatAct(ports, who, { kind: "start", client: C,
      order: "o-1", service } as never);
    expect(start).toMatchObject({ ok: true });
    const reply = await chatAct(ports, who, { kind: "reply", client: C, service,
<<<<<<< HEAD
      text: "A home bakery. Yes to all of these. https://example.com/ "
        + "@walkcafe" } as never);
||||||| merged common ancestors
      text: "A home bakery. https://example.com/ @walkcafe" } as never);
=======
      text: `A home bakery. https://example.com/ @walkcafe ${STORY}` } as
      never);
>>>>>>> origin/claude/w-fourth-join
    expect(reply.message ?? "").toBe("");
    expect((await chatView(ports, C, service as never))?.ready).toBe(true);
    // the client confirms the list they were shown, as their page sends it
    const kept = await ports.store.list(C, "intake-chat");
    const shown = kept.ok ? kept.records[0]?.record.deliverables?.sha256
      : undefined;
    expect(await chatAct(ports, who, { kind: "confirm", client: C, service,
      text: "Confirmed", shown } as never)).toMatchObject({ ok: true });
  });
});
