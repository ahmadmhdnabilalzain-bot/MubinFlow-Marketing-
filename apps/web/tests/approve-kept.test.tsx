// A yes kept because our own last check did not run is not just
// "Kept.": the client reads that we have it and are finishing.
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import { approvePiece } from "../src/app/client/actions";
import { Notice } from "../src/components/client/notice";
import en from "../src/messages/en.json";

const said = vi.hoisted(() => ({ value: {} as object }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Error(`to ${to}`);
} }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: keyof typeof en.me) => en.me[k] }));
vi.mock("../src/server/seat", () => ({ requireClientPerson: async () =>
  ({ client: "demo-bakery", session: "s" }) }));
vi.mock("../src/server/services", () => ({ services: async () =>
  ({ queue: { release: async () => said.value } }) }));

const to = async () => {
  const f = new FormData();
  f.set("action", "a1");
  f.set("hash", "h1");
  return approvePiece(f).catch((e: Error) => e.message);
};
const shown = async (r: string) => new Response((await prerender(
  await Notice({ q: { r } }))).prelude).text();

describe("an approval our own check has not finished", () => {
  it("is shown as had and being checked", async () => {
    said.value = { ok: true, received: true };
    expect(await to()).toBe("to /client/waiting?r=checking");
    expect(await shown("checking")).toContain(
      "We have your approval. We are finishing our own last check.");
  });

  it("an approval that went through still says kept", async () => {
    said.value = { ok: true };
    expect(await to()).toBe("to /client/waiting?r=ok");
    expect(await shown("ok")).toContain(en.me.kept);
  });
});
