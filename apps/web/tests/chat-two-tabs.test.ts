// Two tabs on one first chat, on the app's own road: whatever the second
// tab does, and whenever, every message and file is answered once, in
// order, without the client writing again; a yes stands or is asked for
// once more in true words.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { CLIENT } from "./job-world";
import { at, closeHost, faults, openHost, owner, press, quiet,
  race, record, SEEDS, send, settle, spanOf, TALK, upload, KEY }
  from "./two-tabs-kit";
import { threadOf } from "../src/server/data/mine-thread";

vi.mock("../src/server/chat-presence", () => ({
  judgePresence: async () => ({ check: false, more: true }) }));
process.env["MARKETING_AUTH"] = "scripted";

beforeAll(openHost, 120_000);
afterAll(closeHost);

describe("two tabs on one first chat", () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); });

  it("B lands while A's turn is being read", async () => {
    const span = await spanOf(() => send("a0", "We open on Saturdays."));
    const bad: string[] = [];
    for (let s = 1; s <= SEEDS; s += 1) {
      const { view } = await race(s, span,
        () => send(`a${s}`, "We open on Saturdays."),
        () => send(`b${s}`, "Our shop is on the corner."));
      const f = [...await faults([`a${s}`, `b${s}`]), ...quiet(view)];
      if (f.length) bad.push(`seed ${s} at ${at}: ${f.join("; ")}`);
    }
    expect({ span: span > 1, bad }).toEqual({ span: true, bad: [] });
  }, 600_000);

  it("an upload in tab 2 during a turn in tab 1", async () => {
    const span = await spanOf(() => send("u0", "We open on Saturdays."));
    const bad: string[] = [];
    for (let s = 1; s <= SEEDS; s += 1) {
      const { view } = await race(s, span,
        () => send(`c${s}`, "We open on Saturdays."),
        () => upload(`f${s}`, `menu${s}.txt`));
      const f = [...await faults([`c${s}`]), ...quiet(view)];
      const r = await record();
      const sent = r.uploads.filter((u: any) => u.name === `menu${s}.txt`);
      if (sent.length !== 1) f.push(`file listed ${sent.length} times`);
      else if (!sent[0].read) f.push("file not read");
      const i = r.turns.findIndex((t: any) =>
        t.text.includes(`menu${s}.txt`));
      const first = r.turns.findIndex((t: any) =>
        t.ids?.includes(`${KEY}/c${s}`));
      const named = r.turns.filter((t: any) =>
        t.text === `[the client sent: menu${s}.txt]`).length;
      if (named !== 1) f.push(`file kept ${named} times`);
      if (first < 0 || i < first) f.push(`file out of order ${first},${i}`);
      if (i < 0 || !r.turns.slice(i + 1).some((t: any) =>
        t.from === "agent")) f.push("file unanswered");
      if (f.length) bad.push(`seed ${s} at ${at}: ${f.join("; ")}`);
    }
    expect({ span: span > 1, bad }).toEqual({ span: true, bad: [] });
  }, 600_000);

  it("B lands just after Approve is pressed", async () => {
    // one turn of the app's own before the press: then Approve is open
    const warm = async () => {
      await send("w", "We deliver in Dubai.");
      await settle();
    };
    const span = await spanOf(press, warm);
    const bad: string[] = [];
    const seen = { stands: 0, again: 0, refused: 0 };
    const told = new Set<string>();
    for (let s = 1; s <= SEEDS; s += 1) {
      const { got, view } = await race(s, span, press,
        () => send(`d${s}`, "Our shop is on the corner."), warm);
      const f = [...await faults([`d${s}`]), ...quiet(view)];
      const r = await record();
      const t = await threadOf(owner(), CLIENT, TALK);
      const intake = t.ok ? t.value.intake : null;
      const said = got as { ok: boolean; message?: string };
      if (r.status !== "open" && !intake?.owed) seen.stands += 1;
      else if (intake && (intake.ready || intake.owed)) {
        // one press is asked, and one press is enough
        if (!said.ok) told.add(said.message ?? "");
        // pressed: the page says it was reopened, or asks once more
        else if (intake.owed) told.add("approve-once");
        else if (r.status === "open") told.add(r.reopenings.at(-1).reason);
        else f.push(`pressed again with no word why: ${r.status}`);
        const again = await press();
        if (!again.ok) f.push(`asked again, refused: ${again.message}`);
        else if (said.ok) seen.again += 1;
        else seen.refused += 1;
        const now = (await record()).status;
        if (now === "open") f.push("the second press did not stand");
      } else f.push(`no yes and no way to one: ${r.status} ${said.message}`);
      if (f.length) bad.push(`seed ${s} at ${at}: ${f.join("; ")}`);
    }
    console.log("APPROVE", JSON.stringify({ span, ...seen }));
    console.log("TOLD", JSON.stringify([...told]));
    expect({ span: span > 1, bad }).toEqual({ span: true, bad: [] });
  }, 600_000);
});
