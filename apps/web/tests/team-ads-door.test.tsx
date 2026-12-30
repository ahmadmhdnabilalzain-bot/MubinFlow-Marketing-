// Comments this server cannot read are a person's matter: on the team's
// page in plain words, and no one can close it by hand or with words.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { adsDoorRow }
  from "../../../packages/host-prod/src/ads-missing-doors";
import TeamQueue from "../src/app/team/queue/page";
import { teamMove, teamQueue } from "../src/server/team/queue";

const state = vi.hoisted(() => ({ records: null as never }));
const seat = vi.hoisted(() => ({
  signer: { userId: "operator-u1", role: "operator" }, client: null }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ records: state.records }) }));
vi.mock("../src/server/owner/page", () => ({
  screenLang: async () => "en" }));
vi.mock("../src/server/team/access", async (real) => ({
  ...await real<object>(), requireTeam: async () => seat,
  isTeamSeat: () => true, personOf: () => ({ id: "u1", name: "U" }) }));
vi.mock("../src/components/client/submit", () => ({
  Submit: (p: { value?: string; children: unknown }) =>
    <button value={p.value}>{p.children as never}</button> }));

const page = async () => renderToStaticMarkup(await TeamQueue({
  searchParams: Promise.resolve({}) }));

it("shows it in plain words, and only the server's door ends it",
  async () => {
    const records = memoryRecords();
    state.records = records as never;
    const at = "2026-12-01T09:00:00Z";
    await adsDoorRow(records, "demo", "o1", ["meta"], at);
    const html = await page();
    expect(html).toContain("A running ads order: comments under its ads "
      + "cannot be read here");
    expect(html).toContain("under ads on Meta cannot be read");
    expect(html).toContain('value="take"');
    expect(html).not.toContain('value="done"');
    const id = (await teamQueue(seat as never))![0]!.id;
    expect(await teamMove(seat as never, id, "done", "Noted, we are "
      + "looking at it")).toEqual({ ok: false, code: "closes-itself" });
    expect((await teamQueue(seat as never))![0]!.state).toBe("open");
    await adsDoorRow(records, "demo", "o1", [], at);
    expect((await teamQueue(seat as never))![0]!.state).toBe("released");
  });
