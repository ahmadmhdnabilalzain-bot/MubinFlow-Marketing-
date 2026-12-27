// A film nobody watched, on the team's screen: it is watched and answered
// there, once, by a team seat only; "done" cannot close it.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { filmWorld } from
  "../../../packages/worker-service/tests/film-watched-kit";
import { film } from "../src/app/team/queue/actions";
import TeamQueue from "../src/app/team/queue/page";
import { answerFilm } from "../src/server/team/film-answer";
import { teamMove, teamQueue } from "../src/server/team/queue";

const state = vi.hoisted(() => ({ w: null as any, to: "" }));
const seat = { signer: { userId: "operator-u1", role: "operator" },
  client: null, reader: "operator" };
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: state.w.host.ports,
    records: state.w.records }) }));
vi.mock("../src/server/owner/page", () => ({
  screenLang: async () => "en" }));
vi.mock("../src/server/team/access", async (real) => ({
  ...await real<object>(), requireTeam: async () => seat }));
vi.mock("../src/server/team/lost-takes", () => ({
  lostTakes: async () => [] }));
vi.mock("next/headers", () => {
  const jar = new Map<string, string>();
  return { cookies: async () => ({
    set: (k: string, v: string) => jar.set(k, v),
    get: (k: string) => jar.has(k) ? { value: jar.get(k) } : undefined,
  }) };
});
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { state.to = to; } }));
vi.mock("../src/components/client/submit", () => ({
  Submit: (p: { children: unknown; value?: string }) =>
    <button value={p.value}>{p.children as never}</button> }));

async function world() {
  state.w = await filmWorld();
  await state.w.post();
  const [item] = (await teamQueue(seat as never))!
    .filter((i) => i.kind === "film-unwatched");
  return item!;
}
const screen = async () => renderToStaticMarkup(await TeamQueue(
  { searchParams: Promise.resolve({}) }));
const form = (i: any, press: string, words = "") => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ id: i.id, client: i.client,
    ...i.film, press, words })) f.set(k, String(v));
  return f;
};

describe("a film on the team's screen", () => {
  it("is shown to watch with both answers, and no done", async () => {
    await world();
    const html = await screen();
    for (const s of ["<video", "/api/file/demo-bakery/demo-bakery/media/",
      "value=\"goes-on\"", "value=\"not-good\""]) {
      expect(html).toContain(s);
    }
    expect(html).not.toContain("value=\"done\"");
  });

  it("is closed by its answer, not by marking it done", async () => {
    const i = await world();
    expect(await teamMove(seat as never, i.id, "done", "ok"))
      .toEqual({ ok: false, code: "watch-it" });
    await film(form(i, "goes-on"));
    expect(state.to).toBe("/team/queue?r=ok");
    expect(await screen()).not.toContain("data-testid=\"film\"");
    await film(form(i, "goes-on"));
    expect(state.to).toBe("/team/queue?e=moved");
    expect(await state.w.rows("film-watch")).toHaveLength(1);
  });

  it("is passed by no Enter, and never with words", async () => {
    const i = await world();
    const form1 = (await screen()).split("<form").find((f) =>
      f.includes("value=\"goes-on\""))!;
    const first = /<button[^>]*>/.exec(form1)![0];
    expect(first).toContain("disabled=\"\"");
    await film(form(i, "goes-on", "NOT GOOD: do not publish"));
    expect(state.to).toBe("/team/queue?e=words-with-yes");
    expect(await state.w.rows("film-watch")).toEqual([]);
  });

  it("keeps the line a refused press typed", async () => {
    const i = await world();
    await film(form(i, "goes-on", "the pour is soft"));
    const page = renderToStaticMarkup(await TeamQueue({
      searchParams: Promise.resolve({ e: "words-with-yes" }) }));
    expect(page).toContain("value=\"the pour is soft\"");
  });

  it("turned down, says so and offers no done", async () => {
    const i = await world();
    await state.w.records.put("senior-queue", i.id, {
      ...await state.w.records.get("senior-queue", i.id), turned: true,
      reasons: ["turned down"] });
    const html = await screen();
    expect(html).toContain("Turned down: waiting for the new film");
    expect(html).not.toContain("Nobody has watched this film yet");
    expect(html).not.toContain("value=\"done\"");
  });

  it("needs words for not good", async () => {
    const i = await world();
    await film(form(i, "not-good"));
    expect(state.to).toBe("/team/queue?e=film-no-words");
    expect(await state.w.rows("film-watch")).toEqual([]);
  });

  it.each([
    ["a client's person", { signer: { userId: "c", role: "client" },
      client: "demo-bakery" }],
    ["nobody", null],
  ])("takes no answer from %s", async (_n, who) => {
    const i = await world();
    expect(await answerFilm(who as never, { id: i.id, client: i.client,
      ...i.film as { action: string; version: number; file: string },
      press: "goes-on", words: "" })).toBe("refused");
    expect(await state.w.rows("film-watch")).toEqual([]);
  });
});
