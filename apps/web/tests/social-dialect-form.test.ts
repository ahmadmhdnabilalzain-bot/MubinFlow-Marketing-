// LEDGER 5bf, 4rh: the content form asks for an Arabic dialect, and
// what the client types is filed.
import { describe, expect, it, vi } from "vitest";

const filed = vi.hoisted(() => ({ input: null as unknown }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Error(`REDIRECT ${to}`); } }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => ({ client: "c", signer: { userId: "u" } }) }));
vi.mock("../src/server/data/social-form-write", () => ({
  fileSocialForm: async (_s: unknown, _o: string, input: unknown) => {
    filed.input = input; return { ok: true }; } }));
vi.mock("../src/server/social-view", () => ({
  chooseFirstDay: async () => undefined,
  chooseSplit: async () => undefined }));

import { sendSocialForm } from "../src/app/start/social/actions";

const send = async (dialect: string) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ order: "o1", goal: "orders",
    package: "1", languages: "both", dialect })) f.set(k, v);
  await expect(sendSocialForm(f)).rejects.toThrow(/r=ok/);
  return filed.input as { dialect?: string };
};

describe("the content form's dialect box", () => {
  it("files what was typed, and nothing when left blank", async () => {
    expect((await send(" Emirati ")).dialect).toBe("Emirati");
    expect((await send("")).dialect).toBeUndefined();
  });
});
