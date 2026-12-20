// LEDGER 4ft: the client signs in with an e-mail address and a
// one-time code; no link is ever sent and nothing is a password.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authOf, scriptedCode, scriptedMail } from "../src/server/auth";
import type { AppConfig } from "../src/server/config";

const env = { MARKETING_AUTH: "scripted", NODE_ENV: "test" } as
  unknown as NodeJS.ProcessEnv;
const provider = () => authOf({} as AppConfig, env)!.provider;
const ME = "noor@example.test";

describe("the scripted sign-in sends a code, never a link", () => {
  it("mails 6 digits and no address to open", async () => {
    const before = scriptedMail().length;
    expect(await provider().sendCode(ME)).toEqual({ ok: true });
    const m = scriptedMail().slice(before);
    expect(m).toHaveLength(1);
    expect(m[0]!.to).toBe(ME);
    expect(m[0]!.body).toMatch(/\b\d{6}\b/);
    expect(m[0]!.body + m[0]!.subject).not.toMatch(
      /https?:|www\.|\/auth|callback|href|\/\//i);
    expect(m[0]!.body).toContain(scriptedCode(ME)!);
  });

  it("signs in with the code once, and not twice", async () => {
    const p = provider();
    await p.sendCode(ME);
    const code = scriptedCode(ME)!;
    expect(await p.verifyCode(ME, code)).toMatchObject({ ok: true,
      who: { email: ME } });
    expect((await p.verifyCode(ME, code)).ok).toBe(false);
  });

  it("refuses a wrong code, and stops after five tries", async () => {
    const p = provider();
    await p.sendCode(ME);
    const right = scriptedCode(ME)!;
    const wrong = right === "111111" ? "222222" : "111111";
    for (let i = 0; i < 5; i++) {
      expect((await p.verifyCode(ME, wrong)).ok).toBe(false);
    }
    expect((await p.verifyCode(ME, right)).ok).toBe(false);
  });

  it("lets a code lapse after ten minutes", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const p = provider();
      await p.sendCode(ME);
      const code = scriptedCode(ME)!;
      vi.setSystemTime(Date.now() + 10 * 60_000 + 1000);
      expect((await p.verifyCode(ME, code)).ok).toBe(false);
    } finally { vi.useRealTimers(); }
  });

  it("holds a code for each address, apart", async () => {
    const p = provider();
    await p.sendCode(ME);
    await p.sendCode("lead@example.test");
    expect((await p.verifyCode("lead@example.test", scriptedCode(ME)!))
      .ok).toBe(scriptedCode(ME) === scriptedCode("lead@example.test"));
  });
});

const files = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const f = path.join(d, n);
  return statSync(f).isDirectory() ? files(f) : [f];
});

describe("no link sign-in is left in the application", () => {
  const src = files(path.join(__dirname, "..", "src"))
    .filter((f) => /\.(ts|tsx)$/.test(f));
  it("has no link method, challenge or callback route", () => {
    const link = new RegExp("sendLink|code_challenge|grant_type=pkce"
      + "|auth/callback|signInWithOtp");
    const hits = src.filter((f) => link.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
    expect(src.some((f) => f.includes(`${path.sep}auth${path.sep}callback`)))
      .toBe(false);
  });
});
