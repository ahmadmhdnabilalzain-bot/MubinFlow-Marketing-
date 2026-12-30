// The silence yes is not counted while a talk about the piece has no
// final confirmation (owner, 25 December).
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import {
  atThePieces, CLIENT, NOW, piece, service,
} from "./silence-kit";
import type { open } from "./kit";

/** A talk about the design, opened or then confirmed. */
async function talkOfDesign(p: Awaited<ReturnType<typeof open>>,
  state: "open" | "confirmed") {
  const d = (await piece(p))!;
  const had = await p.ports.store.get(CLIENT, "consult", "talk-design");
  const t = { ...marketingTalkOpen({ id: "talk-design", client: CLIENT,
    n: 1, channel: "consult", opener: "copywriter",
    to: "creative-director", askerTask: "a1", consultTask: "c1",
    question: "Which picture?" }, NOW),
  ref: { artifact: d.artifact, version: d.version } };
  const w = had.ok ? await p.ports.store.replace(CLIENT, "consult",
    { ...had.record, state, answer: "This.", answeredAt: NOW },
    had.version) : await p.ports.store.create(CLIENT, "consult", t);
  expect(w.ok, JSON.stringify(w)).toBe(true);
}

describe("silence and an open talk", () => {
  it("never while a talk about the design is not confirmed",
    async () => {
      const { p, c } = await atThePieces(false);
      const { rec, s } = service(p);
      await talkOfDesign(p, "open");
      await s.tick();
      c.hours(49);
      const held = await s.tick();
      expect(held.silence.map((x) => x.artifact))
        .not.toContain("design-deliverable");
      expect((await piece(p))?.clientApproval).toBeUndefined();
      expect((await rec.list<{ kind: string }>("senior-queue"))
        .map((x) => x.value.kind)).toContain("talk-holds-piece");
      expect((await queuedMessages(rec, CLIENT)).map((m) => m.key)
        .filter((k) => k.startsWith("piece/design-deliverable/")))
        .toEqual([]);
      await talkOfDesign(p, "confirmed");
      // now they are told, and only from now does their window run
      expect((await s.tick()).silence.map((x) => x.artifact))
        .not.toContain("design-deliverable");
      c.hours(25);
      await s.tick(); // the reminder
      c.hours(24);
      expect((await s.tick()).silence.map((x) => x.artifact))
        .toContain("design-deliverable");
      await p.close();
    }, 300_000);
});
