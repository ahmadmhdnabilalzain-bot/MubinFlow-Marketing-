// LEDGER 4yz: the form's choice of language reaches the form's checks;
// every choice is filed, English too (LEDGER 5bf).
import { describe, expect, it, vi } from "vitest";

const filed = vi.hoisted(() => [] as { languages?: string[] }[]);
vi.mock("next/navigation", () => ({ redirect: () => undefined }));
vi.mock("../src/server/api-tokens", () => ({ allow: () => true }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => ({ signer: { userId: "u" }, client: "c" }) }));
vi.mock("../src/server/social-view", () => ({}));
vi.mock("../src/server/data/social-form-write", () => ({
  fileSocialForm: async (_s: unknown, _o: string,
    i: { languages?: string[] }) => { filed.push(i); return { ok: true }; },
}));

import { sendSocialForm } from "../src/app/start/social/actions";

const send = async (choice: string) => {
  const f = new FormData();
  for (const [k, v] of [["order", "o"], ["goal", "orders"],
    ["package", "1"], ["languages", choice]]) f.set(k!, v!);
  await sendSocialForm(f);
  return filed.at(-1)!.languages;
};

describe("4yz: the language choice sent", () => {
  it("files whichever the client chose (5bf)", async () => {
    expect(await send("en")).toEqual(["en"]);
    expect(await send("ar")).toEqual(["ar"]);
    expect(await send("both")).toEqual(["en", "ar"]);
  });
});
