// The spam guard on the public sign-up and join forms: the field no
// person fills, and a count of posts for each address.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Honeypot } from "../src/components/signup/honeypot";
import { TRAP } from "../src/lib/spam-trap";
import { guardForm, POSTS_PER_ADDRESS } from "../src/server/spam-guard";
import { readFileSync } from "node:fs";

const form = (o: Record<string, string> = {}) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const counter = () => {
  const n = new Map<string, number>();
  return async (key: string, max: number) => {
    const c = (n.get(key) ?? 0) + 1; n.set(key, c);
    return c > max ? 60 : 0;
  };
};

describe("spam guard", () => {
  it("lets a post with the trap empty through", async () => {
    expect(await guardForm(form({ email: "a@b.ae" }), "1.1.1.1", "x",
      counter())).toEqual({ ok: true });
    expect(await guardForm(form({ [TRAP]: "  " }), "1.1.1.1", "x",
      counter())).toEqual({ ok: true });
  });
  it("stops a post that filled the trap, and counts nothing", async () => {
    const hit = vi.fn(async () => 0);
    expect(await guardForm(form({ [TRAP]: "http://spam" }), "1.1.1.1",
      "x", hit)).toEqual({ ok: false, why: "bot" });
    expect(hit).not.toHaveBeenCalled();
  });
  it("stops an address that posts too often, only that address",
    async () => {
      const hit = counter();
      for (let i = 0; i < POSTS_PER_ADDRESS; i++) {
        expect((await guardForm(form(), "9.9.9.9", "join", hit)).ok)
          .toBe(true);
      }
      expect(await guardForm(form(), "9.9.9.9", "join", hit))
        .toEqual({ ok: false, why: "wait", seconds: 60 });
      expect((await guardForm(form(), "8.8.8.8", "join", hit)).ok).toBe(true);
      expect((await guardForm(form(), "9.9.9.9", "sign-up", hit)).ok)
        .toBe(true);
    });
  it("renders a trap out of sight and out of the tab order", () => {
    const h = renderToStaticMarkup(<Honeypot />);
    expect(h).toContain(`name="${TRAP}"`);
    expect(h).toContain('tabindex="-1"');
    expect(h).toContain('aria-hidden="true"');
    expect(h).toMatch(/autocomplete="off"/i);
  });
});

describe("the forms carry the guard", () => {
  const src = (p: string) => readFileSync(
    new URL(`../src/${p}`, import.meta.url), "utf8");
  it("calls it first in every step of sign-up and join", () => {
    for (const p of ["app/sign-up/actions.ts", "app/join/actions.ts"]) {
      const s = src(p);
      const steps = s.match(
        /export async function (sendCode|checkCode|finish|submit)/g)!;
      expect(s.match(/guardForm\(/g)!.length).toBe(steps.length);
    }
  });
  it("puts the trap in every form of both", () => {
    for (const [p, n] of [["app/sign-up/page.tsx", 3],
      ["app/join/[kind]/page.tsx", 2],
      ["components/join/talent-form.tsx", 1]] as const) {
      expect(src(p).match(/<Honeypot \/>/g)?.length, p).toBe(n);
    }
  });
});

describe("a program that fills the trap", () => {
  beforeEach(() => vi.resetModules());
  it("is shown the next step and nothing is sent", async () => {
    const start = vi.fn();
    vi.doMock("next/headers", () => ({ headers: async () =>
      new Headers({ "x-forwarded-for": "5.5.5.5" }),
    cookies: async () => ({ set() {} }) }));
    vi.doMock("next/navigation", () => ({ redirect: (u: string) => {
      throw Object.assign(new Error("redirect"), { to: u }); } }));
    vi.doMock("../src/server/signup", () => ({ signupWorld: async () =>
      ({ flow: { start } }) }));
    const { sendCode } = await import("../src/app/join/actions");
    const err = await sendCode(form({ kind: "creator", email: "a@b.ae",
      [TRAP]: "x" })).catch((e) => e);
    expect(start).not.toHaveBeenCalled();
    expect(err.to).toMatch(/^\/join\/creator\?step=code&proof=/);
    const up = await import("../src/app/sign-up/actions");
    const err2 = await up.sendCode(form({ email: "a@b.ae", [TRAP]: "x" }))
      .catch((e) => e);
    expect(start).not.toHaveBeenCalled();
    expect(err2.to).toMatch(/^\/sign-up\?step=code&proof=/);
  });
});
