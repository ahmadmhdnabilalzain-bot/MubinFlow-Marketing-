// The set-up screen (LEDGER 4br, 4bm, 4o, 4h, 4le): the five settings
// and "Consider Arabic" are choices, the items equal the access
// checklist, the expectation text is shown, and section 13 of the
// brief is not shown to the client as a form.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl/server", () => ({
  getLocale: async () => "en",
  getTranslations: async () => (k: string) => k,
}));
vi.mock("next/link", () => ({
  default: ({ children }: { children: unknown }) => children,
}));
const { redirect } = vi.hoisted(() => ({
  redirect: vi.fn((to: string) => { throw new Error(`go:${to}`); }),
}));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => ({ client: "c-1", session: "s" }),
}));
vi.mock("../src/server/data/mine-setup", () => ({
  setupOf: async () => ({ ok: true, value: { choices: held.choices,
    steps: { business: false,
    files: false, platforms: false, content: false, budgets: false,
    people: false } } }),
}));
vi.mock("../src/app/client/actions", () => ({
  saveChoices: async () => undefined,
}));
vi.mock("../src/components/client/steps-a", () => ({
  Business: () => null, Files: () => null, Platforms: () => null,
}));
vi.mock("../src/components/client/steps-b", () => ({
  Budgets: () => null, Content: () => null, People: () => null,
}));
vi.mock("../src/components/client/notice", () => ({ Notice: () => null }));
vi.mock("../src/lib/page-title", () => ({ pageTitle: () => () => ({}) }));

import {
  MARKETING_ACCESS_LINES, MARKETING_SETUP_SETTINGS,
} from "@payroll/contract";
import { MARKETING_EXPECTATION_TEXT } from "@payroll/engine/marketing";
import Setup from "../src/app/client/setup/page";
import Questions from "../src/app/client/questions/page";

const { held } = vi.hoisted(() => ({ held: { choices: {
  considerArabic: false } as Record<string, unknown> } }));
const page = async () => renderToStaticMarkup(
  await Setup({ searchParams: Promise.resolve({}) }));

/** Every <input> of the page, as its attributes. */
const inputs = (html: string) => [...html.matchAll(/<input ([^>]*)>/g)]
  .map((m) => Object.fromEntries([...m[1]!.matchAll(/([\w-]+)="([^"]*)"/g)]
    .map((a) => [a[1], a[2]]))) as Record<string, string>[];

describe("the set-up screen shows the settings as choices", () => {
  it("has each of the five as radio choices, and no free text", async () => {
    const html = await page();
    const all = inputs(html);
    for (const s of MARKETING_SETUP_SETTINGS) {
      expect(html, s.id).toContain(`data-testid="setting-${s.id}"`);
      for (const c of s.choices) {
        expect(all.some((i) => i.type === "radio" && i.name === s.id
          && i.value === c.value), `${s.id}=${c.value}`).toBe(true);
      }
    }
    expect(html).not.toContain("<textarea");
    expect(all.every((i) => i.type === "radio" || i.type === "checkbox"))
      .toBe(true);
  });
  it("asks no business fact as a tick (5by)", async () => {
    const names = inputs(await page()).map((i) => i.name);
    for (const n of ["offers", "leads", "focus"]) {
      expect(names).not.toContain(n);
    }
  });
  it("has Consider Arabic as an unticked box", async () => {
    const box = inputs(await page()).find((i) =>
      i.name === "considerArabic");
    expect(box?.type).toBe("checkbox");
    expect(box).not.toHaveProperty("checked");
  });
  it("holds what was saved, and has a Save button", async () => {
    held.choices = { messages: "client", comments: "agency",
      considerArabic: true };
    const html = await page();
    held.choices = { considerArabic: false };
    const on = inputs(html).filter((i) => "checked" in i)
      .map((i) => `${i.name}=${i.value}`);
    expect(on.sort()).toEqual(["comments=agency", "considerArabic=yes",
      "messages=client"]);
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Save your choices/);
  });
  it("lists one item for each line of the access checklist", async () => {
    const html = await page();
    const lines = [...html.matchAll(/data-line="([^"]+)"/g)]
      .map((m) => m[1]);
    expect(lines.sort()).toEqual([...MARKETING_ACCESS_LINES].sort());
  });
  it("shows the expectation text", async () => {
    expect(await page()).toContain(MARKETING_EXPECTATION_TEXT.en);
  });
});

describe("the questions page is no form (4br, 4le)", () => {
  it("sends the client to the set-up screen", async () => {
    redirect.mockClear();
    await expect(Questions()).rejects.toThrow("go:/client/setup");
    expect(redirect).toHaveBeenCalledWith("/client/setup");
  });
});
