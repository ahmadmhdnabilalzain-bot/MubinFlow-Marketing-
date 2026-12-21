import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { announce, REPEAT_MS } from "./live";

// A made-up page with the one polite region: every write is recorded.
function page() {
  const writes: string[] = [];
  const region: any = { dataset: {}, style: {}, setAttribute() {},
    set textContent(v: string) { writes.push(v); }, get textContent() {
      return writes[writes.length - 1] ?? ""; } };
  const doc: any = { body: { append() {} },
    querySelector: () => region, createElement: () => region };
  return { doc, writes };
}
const spoken = (w: string[]) => w.filter((x) => x !== "");
const flush = () => Promise.resolve();

describe("announce", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
  afterEach(() => { vi.useRealTimers(); });

  it("does not make the same text read again straight away", async () => {
    const { doc, writes } = page();
    announce("Confirmed", doc); await flush();
    announce("Confirmed", doc); await flush();
    announce("Confirmed", doc); await flush();
    expect(spoken(writes)).toEqual(["Confirmed"]);
  });
  it("reads a different text at once", async () => {
    const { doc, writes } = page();
    announce("On", doc); await flush();
    announce("Off", doc); await flush();
    expect(spoken(writes)).toEqual(["On", "Off"]);
  });
  it("reads the same text again after a pause (a second Confirmed)",
    async () => {
      const { doc, writes } = page();
      announce("Confirmed", doc); await flush();
      vi.setSystemTime(Date.now() + REPEAT_MS + 1);
      announce("Confirmed", doc); await flush();
      expect(spoken(writes)).toEqual(["Confirmed", "Confirmed"]);
    });
});
