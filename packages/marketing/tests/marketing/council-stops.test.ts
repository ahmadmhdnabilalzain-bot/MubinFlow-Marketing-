// The lead's ruling on a council that cannot finish, on stand-ins:
// too few seats is a technical stop, too few backed drafts goes to the
// managing director, a seat's no is a question it answers, and a field
// still broken goes to the manager.
import { describe, expect, it } from "vitest";
import { MarketingCouncilRun } from "@payroll/contract";
import { marketingRunCouncil } from "../../src/marketing";
import { input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
type M = ReturnType<typeof member>;
const run = (m: M[]) => marketingRunCouncil(input, m, { rng: seeded() });
const isMd = (s: string) => s.includes("managing director");

describe("seats that break below the quorum", () => {
  it("is a technical stop, not a verdict, with the drafts kept", async () => {
    resetJudge();
    const [a, b, c] = three();
    const r = await run([a!, member("beta", { fail: "review" }), c!]);
    expect(r.status).toBe("held");
    expect(r.heldFor).toBe("technical");
    expect(r.refusedWhy).toMatch(/only 2 members/);
    expect(r.drafts.length).toBeGreaterThan(0);
    expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    expect(b).toBeDefined();
  });
});

describe("fewer than five drafts backed", () => {
  it("has the managing director order the missing ones, then pick",
    async () => {
      resetJudge();
      // every first and refill draft has one headline: no five exists
      const m = three({ headline: (n) => n < 90 ? "One headline"
        : undefined });
      const r = await run(m);
      expect(r.refusedWhy).toBeUndefined();
      expect(r.status).toBe("accepted");
      expect(r.ordered?.orders.length).toBeGreaterThan(0);
      expect(r.picks).toHaveLength(5);
      const asked = m.flatMap((x) => x.calls).find((k) =>
        isMd(k.system) && k.prompt.includes("every draft"))!;
      expect(asked.prompt).toContain("One headline");
      const made = m.flatMap((x) => x.calls).filter((k) =>
        k.phase === "draft" && k.prompt.includes("managing director orders"));
      expect(made.length).toBeGreaterThan(0);
      expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    });
});

/** A seat whose confirmations follow `says`, then yes. */
function objects(m: M, says: boolean[]): M {
  let n = 0;
  return { ...m, async ask(a) {
    if (!a.prompt.startsWith("Confirm the ruling")) return m.ask(a);
    const ok = says[n++] ?? true;
    return { text: JSON.stringify({ confirm: ok, words: "My words." }),
      costUsd: 0.01 };
  } };
}

describe("a seat's no to the final ruling", () => {
  it("is answered by the managing director and asked again", async () => {
    resetJudge();
    const [a, b, c] = three();
    const r = await run([a!, objects(b!, [false, false, false, false]), c!]);
    expect(r.status).toBe("accepted");
    const turns = r.talks!.find((t) => t.seat === "beta")!.turns;
    const answered = turns.findIndex((x) => x.by === "managing-director"
      && x.kind === "event");
    expect(turns[answered - 1]).toMatchObject({ by: "beta", kind: "again" });
    expect(turns.slice(answered + 1).find((x) => x.by === "beta"))
      .toMatchObject({ kind: "confirm" });
  });
  it("holds after two asks, never a refusal", async () => {
    resetJudge();
    const [a, b, c] = three();
    const no = Array<boolean>(20).fill(false);
    const r = await run([a!, objects(b!, no), c!]);
    expect(r.status).toBe("held");
    expect(r.heldFor).toBe("seat");
    expect(r.refusedWhy).toContain("beta");
  });
});

/** A seat whose first draft has a field no repair of its own mends. */
function broken(m: M): M {
  let drafts = 0;
  return { ...m, async ask(a) {
    if (a.phase === "draft" && a.prompt.includes("FIELD REPAIR")) {
      return { text: JSON.stringify({ "concepts.0.layout.1":
        "x".repeat(100_001) }), costUsd: 0.01 };
    }
    const got = await m.ask(a);
    if (a.phase !== "draft" || drafts++ > 0) return got;
    const doc = JSON.parse(got.text);
    doc.concepts[0].layout[1] = "x".repeat(100_001);
    return { ...got, text: JSON.stringify(doc) };
  } };
}

describe("a field its seat cannot mend", () => {
  it("goes to the manager with both failures, and costs no slip",
    async () => {
      resetJudge();
      const [a, b, c] = three();
      const r = await run([a!, broken(b!), c!]);
      expect(r.status).toBe("accepted");
      expect(r.seats.every((s) => s.failures.length === 0)).toBe(true);
      const boss = a!.calls.find((k) => isMd(k.system)
        && k.prompt.includes("FIELD REPAIR"));
      expect(boss?.prompt).toContain("concepts.0.layout.1");
    });
});

describe("the field the manager wrote", () => {
  it("is confirmed by its seat", async () => {
    resetJudge();
    const [a, b, c] = three();
    const r = await run([a!, broken(b!), c!]);
    expect(r.status).toBe("accepted");
    expect(b!.calls.some((k) => k.prompt.startsWith("Confirm the ruling")
      && k.prompt.includes("Short line"))).toBe(true);
  });
  it("holds for a person when the seat says no twice", async () => {
    resetJudge();
    const [a, b, c] = three();
    const r = await run([a!, objects(broken(b!), [false, false]), c!]);
    expect(r.status).toBe("held");
    expect(r.heldFor).toBe("seat");
  });
});

/** Every seat answers as the director with `text` where `when` holds. */
const director = (m: M[], when: (a: { system: string; prompt: string })
  => boolean, text: string) => m.map((x): M => ({ ...x, async ask(a) {
  if (!when(a)) return x.ask(a);
  x.calls.push(a);
  return { text, costUsd: 0.01 };
} }));

describe("a director whose writing fails the gate twice", () => {
  it("on a field: gets the finding, writes once more, then is held",
    async () => {
      resetJudge();
      const [a, b, c] = three();
      const long = "x".repeat(100_001);
      const m = director([a!, broken(b!), c!], (x) => isMd(x.system)
        && x.prompt.includes("FIELD REPAIR"), JSON.stringify({
        "concepts.0.layout.1": long }));
      const r = await run(m);
      expect([r.status, r.heldFor]).toEqual(["held", "technical"]);
      const wrote = a!.calls.filter((k) => isMd(k.system)
        && k.prompt.includes("FIELD REPAIR"));
      expect(wrote).toHaveLength(2);
      expect(wrote[1]!.prompt).toContain("Your last write failed");
      expect(r.refusedWhy).toContain("concepts.0.layout.1");
      expect(r.heldDrafts).toHaveLength(2);
      expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    });
  it("on the five: the same, never the judge's last read", async () => {
    resetJudge();
    const m = director(three({ same: () => [[1, 2]] }),
      (x) => x.system.includes("judge of distinctness"),
      JSON.stringify({ picks: ["none"], why: "x" }));
    const r = await run(m);
    expect([r.status, r.heldFor]).toEqual(["held", "technical"]);
    expect(r.heldDrafts).toHaveLength(2);
    expect(r.refusedWhy).toContain("picks are not");
    expect(r.picks).toHaveLength(0);
  });
});

describe("the director's orders that do not make five", () => {
  it("get the finding once more, then are held with both kept", async () => {
    resetJudge();
    const m = director(three({ headline: (n) => n < 90 ? "One headline"
      : undefined }), (x) => x.prompt.includes("every draft"),
    JSON.stringify({ keep: [], orders: [], why: "none" }));
    const r = await run(m);
    expect([r.status, r.heldFor]).toEqual(["held", "technical"]);
    expect(r.heldDrafts).toHaveLength(2);
    expect(r.refusedWhy).toContain("do not make five");
  });
});
