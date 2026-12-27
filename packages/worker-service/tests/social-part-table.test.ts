// Every part of a film that can go missing, by every answer on its row:
// goOn makes it once; settled goes without it and says so; stop stays.
import { marketingAnswerAlarm, marketingMemoryHost }
  from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import type { SocialPiece } from "../src/social-order-types";
import { piece, rig, stub } from "./social-order-kit";

const C = "demo-bakery";
const short = (part: string): SocialPiece => ({ ...piece("p1"),
  kind: "reel", form: "cinematic", files: ["p1.mp4", "p1.png"],
  film: { file: "p1.mp4", frames: 90, missing: [part] } });

async function order(part: string) {
  const s = stub({}, { count: 1, perPeriod: {} });
  s.ports.makeSet = async () => ({ ok: true, pieces: [short(part)] });
  let made = 0;
  s.ports.remake = async (_c, _o, p) => { made += 1;
    return { ...p, film: { file: "p1.mp4", frames: 90 } }; };
  const r = rig(s);
  const host = marketingMemoryHost({ start: "2026-12-21T08:00:00.000Z" });
  const st = host.ports.store;
  Object.assign((r.e as any).host.ports.store, { get: st.get.bind(st),
    list: st.list.bind(st), create: st.create.bind(st),
    replace: st.replace.bind(st) });
  const days = async (n: number) => {
    for (let d = 0; d < n; d += 1) { r.hours(25); await r.tick(); }
  };
  await r.tick();
  delete s.facts.perPeriod;
  const open = async () => {
    const l = await st.list(C, "alarm");
    return l.ok ? l.records.map((x) => x.record)
      .filter((x) => !x.closedAt) : [];
  };
  const answer = async (a: object) => {
    const [row] = await open();
    await marketingAnswerAlarm(st, C, "talk-held", row!.subject, r.now(),
      "account-manager", { kind: "action", words: "Internal note.",
        ...a } as never);
    await days(8);
    const said = (await r.msgs()).map((m) => JSON.stringify(m)).join();
    return { made, sent: s.calls.deliver, rows: (await open()).length,
      said, gone: (await r.state())!.notMade ?? [] };
  };
  return { answer, open, days, s };
}

describe.each(["music", "sound effects", "captions"])(
  "a film short of its %s", (part) => {
    it("waits on one row and is never handed in", async () => {
      const t = await order(part);
      await t.days(8);
      expect([t.s.calls.deliver, (await t.open()).length]).toEqual([0, 1]);
    });
    it("goOn: made once and delivered whole", async () => {
      const got = await (await order(part)).answer({ goOn: true });
      expect([got.made, got.sent, got.rows, got.gone])
        .toEqual([1, 1, 0, []]);
      expect(got.said).not.toMatch(/not included/i);
    });
    it("settled: delivered without it, and the client told", async () => {
      const got = await (await order(part)).answer({ settled: true });
      expect([got.made, got.sent, got.rows]).toEqual([0, 1, 0]);
      expect(got.gone).toMatchObject([{ id: "p1", part }]);
      expect(got.said).toContain(`the ${part} of the video of`);
      expect(got.said).not.toContain("Internal note");
    });
    it("stop: stays, the row open", async () => {
      const got = await (await order(part))
        .answer({ reply: { do: "stop" } });
      expect([got.made, got.sent, got.rows]).toEqual([0, 0, 1]);
    });
  });
