// A job number goes into a redirect path: it is encoded, so a stray
// character in a form field can never change the path it lands on.
import { beforeEach, describe, expect, it, vi } from "vitest";

const seen: string[] = [];
vi.mock("next/navigation", () => ({ redirect: (u: string) => {
  seen.push(u); throw new Error("redirect"); } }));
vi.mock("../src/server/seat", () => ({ requireClientPerson:
  async () => ({ client: "c-1", session: "s" }) }));
vi.mock("../src/server/data/mine-job", () => ({
  jobAct: async () => ({ ok: true }) }));
vi.mock("../src/server/data/mine-motion", () => ({
  chooseMotion: async () => ({ ok: false, code: "refused",
    message: "no" }) }));
import { approveFinal, chooseMotionAction } from
  "../src/app/client/job/[job]/actions";

const form = (job: string) => {
  const f = new FormData(); f.set("job", job); f.set("motion", "live-3d");
  return f;
};
const BAD = "J-1/../../admin?x=1#y";
beforeEach(() => { seen.length = 0; });

describe("redirect paths hold the job encoded", () => {
  it("encodes it after an act", async () => {
    await approveFinal(form(BAD)).catch(() => undefined);
    expect(seen[0]).toMatch(/^\/client\/job\/J-1%2F\.\.%2F\.\.%2Fadmin%3F/);
    expect(new URL(seen[0]!, "https://x.test").pathname.split("/"))
      .toHaveLength(4);
  });
  it("encodes it after the motion choice", async () => {
    await chooseMotionAction(form(BAD)).catch(() => undefined);
    expect(seen[0]).toMatch(/^\/client\/job\/J-1%2F\.\.%2F\.\.%2Fadmin%3F/);
  });
  it("leaves a plain job number as it was", async () => {
    await approveFinal(form("C-0001-J001")).catch(() => undefined);
    expect(seen[0]).toMatch(/^\/client\/job\/C-0001-J001\?/);
  });
});
