// The support form: a refusal keeps what was written, and the limit
// follows the address the proxy reports.
import { describe, expect, it, vi } from "vitest";
import { Went, form, html, went } from "./audit-kit";

const h = vi.hoisted(() => ({ keys: [] as string[], code: "too-long" }));
vi.mock("next/navigation", () => ({ redirect: (to: string) => {
  throw new Went(to); } }));
vi.mock("next/headers", () => ({ headers: async () => ({
  get: (n: string) => n === "x-forwarded-for" ? "6.6.6.6, 2.2.2.2"
    : null }) }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en" }));
vi.mock("../src/server/seat", () => ({ currentSeat: async () => null }));
vi.mock("../src/server/api-tokens", () => ({
  allow: (k: string) => { h.keys.push(k); return true; } }));
vi.mock("../src/server/data/support", () => ({ fileSupport: async () =>
  h.code ? { ok: false, code: h.code } : { ok: true } }));

const post = () => form({ topic: "payment", email: "a@b.ae", order: "",
  message: "Where is my invoice?" });

describe("sending support", () => {
  it("gives back what was written when it is refused", async () => {
    h.code = "too-long";
    const { sendSupport } = await import("../src/app/support/actions");
    const r = await sendSupport({ error: null, values: {} }, post());
    expect(r).toMatchObject({ error: "too-long",
      values: { message: "Where is my invoice?", topic: "payment" } });
  });
  it("says it was sent", async () => {
    h.code = "";
    const { sendSupport } = await import("../src/app/support/actions");
    expect(await went(sendSupport({ error: null, values: {} }, post())))
      .toBe("/support?r=ok");
  });
  it("counts by the address the proxy added", async () => {
    expect(h.keys.at(-1)).toBe("support:2.2.2.2");
  });
});

describe("the form", () => {
  it("shows the words again with the reason", async () => {
    const { SupportForm } = await import("../src/app/support/form");
    const w = { topic: "Topic", topicPick: "Pick",
      topics: { payment: "Payment" }, order: "Order", orderNone: "None",
      email: "Email", emailHint: "h", emailSaved: "s", message: "Message",
      messageHint: "m", send: "Send",
      errors: { "too-long": "Too long" } };
    const out = await html(<SupportForm w={w} email={null} orders={[]}
      error="too-long" typed={{ message: "Where is my invoice?",
        topic: "payment", email: "a@b.ae" }} />);
    expect(out).toContain("Where is my invoice?</textarea>");
    expect(out).toContain('value="a@b.ae"');
    expect(out).toContain("Too long");
    expect(out).toMatch(/<option value="payment" selected/);
  });
});
