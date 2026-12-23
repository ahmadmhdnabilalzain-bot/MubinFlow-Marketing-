// Closing a page with Stripe, over a stand-in.
import { describe, expect, it } from "vitest";
import { stripePay, type HttpRequest } from "../src";

const port = (answers: Record<string, [number, object]>,
  seen: HttpRequest[]) => stripePay({ key: async () => "sk_test_x",
  webhookSecret: async () => "whsec_x", http: async (r) => {
    seen.push(r);
    const [status, body] = answers[r.method]!;
    return { status, body: JSON.stringify(body) };
  } });

describe("closing a payment page", () => {
  it("asks Stripe to expire the session", async () => {
    const seen: HttpRequest[] = [];
    expect(await port({ POST: [200, {}] }, seen).expire!("cs_1"))
      .toEqual({ ok: true });
    expect(seen[0]!.url).toBe(
      "https://api.stripe.com/v1/checkout/sessions/cs_1/expire");
  });
  it("counts an expired one as closed, a paid one not", async () => {
    const no: [number, object] = [400, { error: { message: "not open" } }];
    expect((await port({ POST: no, GET: [200, { status: "expired" }] },
      []).expire!("cs_1")).ok).toBe(true);
    expect((await port({ POST: no, GET: [200, { status: "complete" }] },
      []).expire!("cs_1")).ok).toBe(false);
  });
});
