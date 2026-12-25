// A Google Ads disconnect that fails says why: that ads still run only
// when a campaign would not pause.
import { describe, expect, it, vi } from "vitest";
import { NOT_PAUSED }
  from "../../../packages/host-prod/src/google-ads-connector";

const said = vi.hoisted(() => ({ message: "" }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { throw new Error(to); } }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "C-0042", session: "s" }) }));
vi.mock("../src/server/services", () => ({ services: async () => ({}) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ connect: {
  unlink: async () => ({ ok: false, code: "platform-error",
    message: said.message }) } }) }));

async function disconnect(message: string): Promise<string> {
  said.message = message;
  const { disconnectPlatform } = await import("../src/app/client/actions");
  const f = new FormData();
  f.set("platform", "google-ads");
  return disconnectPlatform(f).then(() => "", (e: Error) => e.message);
}

describe("disconnecting Google Ads", () => {
  it("says ads still run when a campaign would not pause", async () => {
    expect(await disconnect(NOT_PAUSED))
      .toBe("/client/connect/google-ads?e=pause");
  });
  it("says only that it failed for any other cause", async () => {
    expect(await disconnect("the store did not answer"))
      .toBe("/client/connect/google-ads?e=unlink");
  });
});
