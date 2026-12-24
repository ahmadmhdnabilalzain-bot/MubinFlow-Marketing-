// Nothing a client types or presses on the chat page is lost or done
// twice, and nothing is shown done that was not sent (LEDGER 5bz).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { once } from "../src/server/send-once";
import { fileChosen, press, told } from "../src/lib/press";

const read = (f: string) => readFileSync(path.join(import.meta.dirname,
  "../src", f), "utf8");
const pages = read("app/client/chat/page.tsx")
  + read("components/client/piece-review.tsx");
const plain = pages.match(/<form\b[\s\S]*?<\/form>/g) ?? [];

describe("words typed on the chat page", () => {
  it("are never in a form that only posts", () => {
    expect(plain.length).toBeGreaterThan(0);
    expect(plain.filter((f) => /<(Textarea|Input)\b/.test(f))).toEqual([]);
  });
});

describe("one send, one id", () => {
  it("is acted on once, however often it arrives", async () => {
    const r = memoryRecords();
    let acted = 0;
    const act = async () => { acted += 1; return { ok: true }; };
    expect(await once(r, "c1/a", () => 0, act)).toEqual({ ok: true });
    expect(await once(r, "c1/a", () => 0, act)).toEqual({ ok: true });
    expect(acted).toBe(1);
  });

  it("is not told as taken while it is still being taken", async () => {
    const r = memoryRecords();
    let free = () => {};
    const slow = once(r, "c1/a", () => 0, () => new Promise<
      { ok: boolean }>((ok) => {
      free = () => ok({ ok: true });
    }));
    await new Promise((ok) => setTimeout(ok, 0));
    await expect(once(r, "c1/a", () => 1, async () => ({ ok: true })))
      .rejects.toThrow(/still being taken/);
    free();
    await slow;
  });

  it("may be sent again when the act failed", async () => {
    const r = memoryRecords();
    await expect(once(r, "c1/a", () => 0, async () => {
      throw new Error("down");
    })).rejects.toThrow("down");
    expect(await once(r, "c1/a", () => 1, async () => ({ ok: true })))
      .toEqual({ ok: true });
  });
});

describe("a button that agrees to something", () => {
  it("is not done when it was not sent, and is not sent again by itself",
    async () => {
      let sends = 0;
      const out = await press(async () => {
        sends += 1;
        throw new Error("no connection");
      });
      await new Promise((ok) => setTimeout(ok, 20));
      expect(out).toEqual({ sent: false });
      expect(sends).toBe(1);
    });

  it("leaves one answer in the address, never an old one", () => {
    expect(told("http://x/c?e=closed&piece=1", undefined).search)
      .toBe("?piece=1&r=ok");
    expect(told("http://x/c?r=ok", "closed").search).toBe("?e=closed");
  });

  it("says what the server said", async () => {
    expect(await press(async () => ({ ok: false, code: "closed" })))
      .toEqual({ sent: true, code: "closed" });
    expect(await press(async () => ({ ok: true }))).toEqual({ sent: true });
  });

  it("is never a plain form on the chat page", () => {
    expect(plain.length).toBeGreaterThan(0);
    expect(plain.filter((f) => /approve|handOver/i.test(f))).toEqual([]);
  });
});

describe("a chosen file not yet sent", () => {
  it("is worth a warning before the page is left", () => {
    const form = (n: number) => ({ querySelectorAll: () =>
      [{ files: { length: n } }] });
    expect(fileChosen(form(1))).toBe(true);
    expect(fileChosen(form(0))).toBe(false);
    expect(fileChosen(null)).toBe(false);
  });
});
