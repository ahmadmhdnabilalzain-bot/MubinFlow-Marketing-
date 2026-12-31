import { describe, expect, it } from "vitest";
import { terminatePod } from "../src/runpod";

const answers = (...status: number[]) => {
  let n = 0;
  const seen: string[] = [];
  const http = (async (u: string) => {
    seen.push(String(u));
    const s = status[Math.min(n++, status.length - 1)]!;
    if (s === 0) throw new Error("connection reset");
    return new Response("{}", { status: s });
  }) as typeof fetch;
  return { seen, http };
};

describe("ending a rented machine", () => {
  it("is tried again when the first try fails", async () => {
    const a = answers(500, 200);
    await terminatePod("p1", "https://r.test", a.http, async () => {});
    expect(a.seen).toHaveLength(2);
    const b = answers(0, 200);
    await terminatePod("p1", "https://r.test", b.http, async () => {});
    expect(b.seen).toHaveLength(2);
  });
  it("says so when it never ends", async () => {
    const a = answers(500);
    await expect(terminatePod("p1", "https://r.test", a.http,
      async () => {})).rejects.toThrow(/p1/);
    expect(a.seen).toHaveLength(4);
  });
});
