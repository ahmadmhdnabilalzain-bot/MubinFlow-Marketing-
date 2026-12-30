// Owner rule: what a client types is kept whole. Long words go in at
// the form and are read back as they reached the record.
import { describe, expect, it, vi } from "vitest";

const got: unknown[] = [];
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { throw new Error(`redirect ${to}`); } }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c1" }) }));
vi.mock("../src/server/profile-view", () => ({
  changeProfileFor: async (_s: unknown, _c: string, act: unknown) => {
    got.push(act);
  } }));
vi.mock("../src/server/load", () => ({ loadServer: async () => ({
  recordOf: async () => ({ direction: {} }),
  fileAct: async (_c: string, _o: string, act: unknown) => {
    got.push(act);
  } }) }));
vi.mock("../src/server/data/common", async (orig) => ({
  ...(await orig<object>()), seatFor: async () => ({ ok: true,
    value: { ports: { store: {} } } }) }));
// no talk is held here, and the record of what was heard is its own test
vi.mock("../src/server/talk-shut", () => ({
  jobTalkShut: async () => false, orderWaits: async () => false }));
vi.mock("../src/server/heard", () => ({ heard: async () => {} }));

const { chooseDirection } = await import("../src/server/social-view");
const { addLine, changeLine } = await import(
  "../src/app/client/profile/actions");
const long = "we bake sourdough. ".repeat(4_800).trim();
const form = (v: Record<string, string>) => {
  const f = new FormData();
  for (const [k, x] of Object.entries(v)) f.set(k, x);
  return f;
};

describe("a long line on the profile", () => {
  it("is over ninety thousand characters in this test", () => {
    expect(long.length).toBeGreaterThan(90_000);
  });
  it("changed: reaches the record whole", async () => {
    await changeLine(form({ id: "f1", say: long }));
    expect(got.at(-1)).toMatchObject({ kind: "change", say: long });
  });
  it("added: reaches the record whole", async () => {
    await addLine(form({ area: "business", say: long }));
    expect(got.at(-1)).toMatchObject({ kind: "add", say: long });
  });
});

describe("a long idea of the client's own", () => {
  it("reaches the order whole", async () => {
    await chooseDirection({} as never, "c1", "o1", long);
    expect(got.at(-1)).toMatchObject({ kind: "direction", text: long });
  });
});
