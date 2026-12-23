import { describe, expect, it } from "vitest";
import { logoAct } from "../src/logo-acts";
import { logoOrderPorts, type LogoMakers } from "../src/logo-ports";
import type { LogoEvent } from "../src/logo-order";
import { standInMakers, workOf } from "../src/logo-standin";
import { memoryRecords } from "../src/records";

const NOW = "2027-01-01T10:00:00.000Z";
function world() {
  const list: LogoEvent[] = [{ kind: "paid" },
    { kind: "routes", set: 1, routes: 5, at: NOW }];
  const ev = { orders: async () => ["o1"], list: async () => [...list],
    add: async (_c: string, _o: string, e: LogoEvent) => {
      list.push(e);
    } };
  const records = memoryRecords();
  const env = { records, host: { ports: { store: {
    get: async () => ({ ok: false }) } } } } as never;
  return { list, ev, env, records };
}

describe("the client's own words", () => {
  it("keeps feedback and hands it to the maker", async () => {
    const w = world();
    const r = await logoAct(w.env, w.ev, "c", "o1",
      { kind: "feedback", text: "Warmer colours", concept: "c1-2" }, NOW);
    expect(r.ok).toBe(true);
    expect(w.list.at(-1)).toMatchObject({ kind: "feedback",
      text: "Warmer colours", concept: "c1-2" });
    let heard: string[] = [];
    const makers = { adjust: async (_c: string, _o: string,
      said?: string[]) => {
      heard = said ?? [];
      return { ok: true };
    } } as unknown as LogoMakers;
    await logoOrderPorts(w.ev, makers, () => NOW).run("c", "o1", "adjust",
      NOW);
    expect(heard).toEqual(["c1-2: Warmer colours"]);
  });
  it("keeps the words of a change", async () => {
    const w = world();
    await logoAct(w.env, w.ev, "c", "o1", { kind: "change", piece: "logo",
      text: "Wrong phone number", fact: true }, NOW);
    expect(w.list.at(-1)).toMatchObject({ kind: "revision-asked",
      text: "Wrong phone number" });
  });
});

describe("the stand-in maker hears the client", () => {
  it.each([["adjust", "Warmer colours"], ["revise", "Bolder"],
    ["fix", "Wrong phone number"]] as const)("%s keeps the words",
    async (step, text) => {
      const w = world();
      const m = standInMakers(w.records, w.ev.list);
      await m[step]("c", "o1", [text]);
      expect((await workOf(w.records, "c", "o1")).heard)
        .toEqual([{ step, said: text }]);
    });
});

describe("a pick is of a concept shown for the order", () => {
  const pick = async (concept: string) => {
    const w = world();
    await standInMakers(w.records, w.ev.list).routes("c", "o1", 1);
    const r = await logoAct(w.env, w.ev, "c", "o1",
      { kind: "pick", concept }, NOW);
    return { r, picked: w.list.filter((e) => e.kind === "picked") };
  };
  it("takes a shown one", async () => {
    expect((await pick("c1-2")).r.ok).toBe(true);
  });
  it.each(["c2-1", "made-up", ""])("refuses %s", async (id) => {
    const { r, picked } = await pick(id);
    expect(r).toMatchObject({ ok: false, code: "not-shown" });
    expect(picked).toEqual([]);
  });
});
