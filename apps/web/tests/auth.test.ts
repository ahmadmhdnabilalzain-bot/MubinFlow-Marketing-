import { createHash } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import { storeBook } from "@payroll/marketing-signup";
import {
  supabaseProvider, type AuthRequest,
} from "../src/server/supabase";
import { directoryOf } from "../src/server/directory";
import { prodKit } from "./prod-kit";
import type { HostKit } from "../src/server/kit";

const KEY = "sb-publishable-0001";
const seen: AuthRequest[] = [];
const script = (status: number, json: unknown) =>
  supabaseProvider({ url: "https://abc.supabase.co/", anonKey: KEY,
    http: async (r) => { seen.push(r); return { status, json }; } });
afterEach(() => { seen.length = 0; });

describe("sign-in by e-mail link (Supabase, PKCE)", () => {
  it("asks for the link with a challenge; the key is a header only",
    async () => {
      const r = await script(200, {}).sendLink("noor@example.test");
      if (!r.ok) throw new Error(r.message);
      const q = seen[0]!;
      expect(q.url).toBe("https://abc.supabase.co/auth/v1/otp");
      expect(q.headers.apikey).toBe(KEY);
      expect(q.url).not.toContain(KEY);
      const b = JSON.parse(q.body);
      expect(b).toMatchObject({ email: "noor@example.test",
        code_challenge_method: "s256", create_user: false });
      expect(b.code_challenge).toBe(createHash("sha256")
        .update(r.verifier).digest("base64url"));
      expect(q.body).not.toContain(r.verifier);
    });

  it("gives the provider's own words when it refuses", async () => {
    const r = await script(429, { msg: "email rate limit exceeded" })
      .sendLink("a@example.test");
    expect(r).toEqual({ ok: false, message: "email rate limit exceeded" });
  });

  it("exchanges the code with the verifier for a confirmed person",
    async () => {
      const p = script(200, { access_token: "t".repeat(40),
        user: { id: "7c1f", email: "Noor@Example.test",
          email_confirmed_at: "2026-12-07T08:00:00Z" } });
      const r = await p.verify("code-1", "verifier-1");
      expect(r).toEqual({ ok: true, who: { subject: "7c1f",
        email: "Noor@Example.test" } });
      expect(seen[0]!.url).toBe(
        "https://abc.supabase.co/auth/v1/token?grant_type=pkce");
      expect(JSON.parse(seen[0]!.body)).toEqual({ auth_code: "code-1",
        code_verifier: "verifier-1" });
    });

  it("does not take an address the provider has not confirmed",
    async () => {
      const r = await script(200, { user: { id: "1",
        email: "x@example.test" } }).verify("c", "v");
      expect(r.ok).toBe(false);
    });

  it("keeps the token out of what it says", async () => {
    const r = await script(400, { error_description:
      "invalid flow state" }).verify("c", "v");
    expect(r).toEqual({ ok: false, message: "invalid flow state" });
  });
});

describe("who an address is, in the product's own records", () => {
  const open: HostKit[] = [];
  afterEach(async () => { while (open.length) await open.pop()!.close(); });

  it("knows the operator by the environment, an owner by sign-up",
    async () => {
      const { kit } = await prodKit();
      open.push(kit);
      const book = storeBook(kit.ports.store, kit.capabilities.billing);
      const client = await book.newClient("kestrel-bakery", {
        business: "Kestrel Bakery", email: "noor@example.test",
        createdAt: "2026-12-07T08:00:00Z" }, { version: "1+1",
        wording: "terms", at: "2026-12-07T08:00:00Z",
        by: { userId: "owner-noor@example.test", name: "Kestrel" } },
        { registry: "operator", strict: false });
      const dir = directoryOf(kit, { ...process.env,
        MARKETING_OPERATOR_EMAILS: "ops@example.test, lead@example.test" });
      const o = await dir("lead@example.test");
      expect(o?.signer.role).toBe("operator");
      expect(o?.client).toBeNull();
      const c = await dir("noor@example.test");
      expect(c?.client).toBe(client);
      expect(c?.signer.role).toBe("client-owner");
      expect(await dir("stranger@example.test")).toBeNull();
    });
});
