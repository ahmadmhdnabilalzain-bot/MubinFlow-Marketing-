// The recorded chat stand-in still takes a walk to the signed intake.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_FIELDS } from "@payroll/contract";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { chatAct, chatView } from "../src/server/chat-run";
import { chatStandIn } from "../src/server/chat-standin";
import { logoFile } from
  "../../../packages/marketing/tests/marketing/services/true-answers";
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
    const reply = await chatAct(ports, who, { client: C, service,
      // a logo order is for a client who has none
      ...(service === "logo-identity" ? { kind: "reply" }
        : { kind: "upload", files: [logoFile()] }), text:
        "A home bakery. Yes to all of these. https://example.com/ "
        + `@walkcafe ${STORY}` } as never);
    expect(reply.message ?? "").toBe("");
    // one question a turn: the client says yes to each as it comes
    for (let n = 0; n < 5; n += 1) {
      const v = await chatView(ports, C, service as never);
      expect(v?.turns.at(-1)?.text.match(/[?؟]/g)?.length ?? 0)
        .toBeLessThan(2);
      if (v?.ready) break;
      expect(await chatAct(ports, who, { kind: "reply", client: C,
        service, text: "Yes." } as never)).toMatchObject({ ok: true });
    }
    expect((await chatView(ports, C, service as never))?.ready).toBe(true);
    // the client confirms the list they were shown, as their page sends it
    const kept = await ports.store.list(C, "intake-chat");
    const shown = kept.ok ? kept.records[0]?.record.deliverables?.sha256
      : undefined;
    expect(await chatAct(ports, who, { kind: "confirm", client: C, service,
      text: "Confirmed", shown } as never)).toMatchObject({ ok: true });
  });
});
