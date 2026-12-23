// The bell and its opt-in are on the client's pages.
import { describe, expect, it, vi } from "vitest";
import { html } from "./audit-kit";

const seat = { client: "c1", signer: { name: "A", role: "client-owner" } };
vi.mock("next-intl/server", () => ({ getLocale: async () => "ar",
  getTranslations: async () => Object.assign((k: string) => k,
    { has: () => true }) }));
vi.mock("next/link", () => ({ default: (p: { children: unknown }) =>
  <a>{p.children as never}</a> }));
vi.mock("../src/server/seat", () => ({
  requireClientPerson: async () => seat }));
vi.mock("../src/app/auth-actions", () => ({ signOut: "/out" }));
vi.mock("../src/components/app", () => {
  const box = (p: { children?: unknown }) => <div>{p.children as never}
  </div>;
  return { Avatar: box, Badge: box, Button: box, Card: box,
    LanguageSwitch: box };
});
vi.mock("../src/components/client/tabs", () => ({
  DesktopNav: () => null, TabBar: () => null }));
vi.mock("../src/components/client/help-widget", () => ({
  HelpWidget: () => null }));
vi.mock("../src/components/client/bell", () => ({
  Bell: (p: { lang: string }) => <i data-bell={p.lang} /> }));
vi.mock("../src/components/client/notify-optin", () => ({
  NotifyOptIn: (p: { lang: string }) => <i data-optin={p.lang} /> }));

describe("notifications on the client's pages", () => {
  it("has the bell in the header of every client page", async () => {
    const { default: Layout } = await import("../src/app/client/layout");
    const out = await html(await Layout({ children: <p /> }));
    expect(out.split("<main")[0]).toContain('data-bell="ar"');
  });
  it("offers the opt-in on the account page", async () => {
    const { default: Page } = await import("../src/app/client/account/page");
    expect(await html(await Page())).toContain('data-optin="ar"');
  });
});
