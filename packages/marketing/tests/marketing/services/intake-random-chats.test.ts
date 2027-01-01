// Three hundred seeded chats over the five services (LEDGER 5dq): each
// turn is a true value, a put-off, a question, a refusal, a yes, a no, a
// correction, a repeat, a change, a second upload, a taking back, a retry,
// a restart, a second order or a team answer that settles nothing. Every
// line of every list is played, and a stand-in reader rules by what the
// client truly gave. After every turn the rules of the first chat hold.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES } from "@payroll/contract";
import { play, seen } from "./random-chat-kit";
import { linesOf, played } from "./random-chat-lines";

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe("random chats", () => {
  it("open the door only on what the client truly gave", async () => {
    const broken: string[] = [];
    for (const seed of SEEDS) {
      const fault = await play(seed);
      if (fault) broken.push(`seed ${seed}: ${fault}`);
    }
    const kinds = new Map<string, number>();
    for (const b of broken) {
      const k = b.replace(/^seed \d+: /, "").replace(/ \[.*$/, "");
      kinds.set(k, (kinds.get(k) ?? 0) + 1);
    }
    expect({ failing: broken.length, kinds: [...kinds],
      first: broken.slice(0, 5) })
      .toEqual({ failing: 0, kinds: [], first: [] });
    expect(seen.open).toBeGreaterThan(50);
    expect([...played].sort()).toEqual(MARKETING_INTAKE_SERVICES
      .flatMap((s) => linesOf(s).map((l) => `${s}/${l.field}`)).sort());
  }, 600_000);
});
