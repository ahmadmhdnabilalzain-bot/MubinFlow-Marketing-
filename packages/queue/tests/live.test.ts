// Live proofs, off unless MARKETING_QUEUE_LIVE=1 (the lead runs them):
// the metered interface with a real key, taken from ANTHROPIC_API_KEY
// into the Secrets port and nowhere else; and, with MARKETING_PG_URL, two
// pools of real connections claiming from one queue at once.
import { describe, expect, it } from "vitest";
import { marketingMemorySecrets } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { connectPg } from "@payroll/marketing-host-pg";
import { claim, enqueue, migrateQueue, meteredSession, priceTable } from
  "../src";

const live = process.env.MARKETING_QUEUE_LIVE === "1";

describe.skipIf(!live)("live", () => {
  it.skipIf(!process.env.ANTHROPIC_API_KEY)("one real turn", async () => {
    const secrets = marketingMemorySecrets();
    const m = marketingMintCapabilities({}, ["model-key"]);
    if (!m.ok) throw new Error("mint");
    const s = await secrets.seal("operator", { purpose: "model-key",
      value: process.env.ANTHROPIC_API_KEY! });
    if (!s.ok) throw new Error("seal");
    const events: unknown[] = [];
    const end = await meteredSession({ secrets, cap: m.capabilities.adapter,
      holder: "operator", key: { name: "model-key", ref: s.ref },
      prices: priceTable(), today: () => new Date().toISOString() })
      .run({ system: "Answer in one word.", first: "Say ready.",
        model: "claude-sonnet-5-5", tools: [], native: [],
        limits: { maxTurns: 2, maxSeconds: 60, maxCostMicros: 50_000 },
        signal: new AbortController().signal,
        dispatch: async () => ({ text: "", images: [] }),
        emit: (e) => { events.push(e); } });
    expect(end.reason).toBe("finished");
    expect(end.costMicros).toBeGreaterThan(0);
  }, 90_000);

  it.skipIf(!process.env.MARKETING_PG_URL)("two pools never take one "
    + "unit twice", async () => {
    const schema = `qlive_${Date.now()}`;
    const a = await connectPg(process.env.MARKETING_PG_URL!,
      { searchPath: schema });
    await a.exec(`create schema ${schema}`);
    const b = await connectPg(process.env.MARKETING_PG_URL!,
      { searchPath: schema });
    try {
      await migrateQueue(a, () => new Date().toISOString());
      for (let i = 0; i < 200; i++) {
        await enqueue(a, Date.now, { id: `u${i}`, client: `c-${i % 20}`,
          kind: "k" });
      }
      const s = { perClient: 99, perKind: 99, kinds: {}, leaseMs: 60_000,
        retryMs: [], leaseLossRetries: 1 };
      const take = async (db: typeof a, w: string) => {
        const out: string[] = [];
        for (;;) {
          const u = await claim(db, Date.now, w, 5, s);
          if (!u.length) return out;
          out.push(...u.map((x) => x.id));
        }
      };
      const [x, y] = await Promise.all([take(a, "a"), take(b, "b")]);
      expect(new Set([...x, ...y]).size).toBe(200);
      expect(x.length + y.length).toBe(200);
    } finally {
      await a.exec(`drop schema ${schema} cascade`);
      await a.close(); await b.close();
    }
  }, 120_000);
});
