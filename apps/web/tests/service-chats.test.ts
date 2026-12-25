import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_SERVICES, MARKETING_SIGNUP_SERVICES,
  marketingClientArabicShown, marketingClientLineHeld,
} from "@payroll/contract";
import services from "../../../org/services.json";
import { SERVICE_CHATS, chatRouteOf, serviceChat } from
  "../src/lib/service-chats";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { classifyChange } from "../src/lib/change-rules";
import { chatAct, chatView, noChatReviewer } from
  "../src/server/chat-run";

// One map of every service and its chat route (LEDGER 4rk): the change
// guard, the chat page and the support page read this one file.
describe("org/service-chats.json", () => {
  const ids = (f: (s: typeof SERVICE_CHATS[number]) => boolean) =>
    SERVICE_CHATS.filter(f).map((s) => s.id);
  it("lists the five that launch together, then those that come later",
    () => {
      expect(ids((s) => s.launch)).toEqual(["website", "logo",
        "social-content", "seo-geo", "social-campaigns"]);
      expect(ids((s) => !s.launch)).toEqual(["ugc", "photography",
        "videography"]);
    });
  it("gives each service its names, EN and formal AR", () => {
    for (const s of SERVICE_CHATS) {
      expect(s.name.en.length).toBeGreaterThan(2);
      // Arabic once the group has a passing record, else the English.
      if (marketingClientArabicShown("service-chats")
        && !marketingClientLineHeld(`service-chats.name.${s.id}`)) {
        expect(/[\u0600-\u06FF]/.test(s.name.ar)).toBe(true);
      } else expect(s.name.ar).toBe(s.name.en);
      expect(/\bAI\b/.test(s.name.en)).toBe(false);
    }
  });
  it("gives each launching service its own chat, the later ones none",
    () => {
      for (const s of SERVICE_CHATS) {
        expect(s.route).toBe(s.launch
          ? `/client/chat?service=${s.id}` : null);
        expect(s.intake === null).toBe(!s.launch);
      }
    });
  it("uses the module's own intake question sets", () => {
    for (const s of SERVICE_CHATS.filter((x) => x.intake)) {
      expect((MARKETING_INTAKE_SERVICES as readonly string[])
        .includes(s.intake!)).toBe(true);
      const known = new Set(services.services.map((x) => x.id));
      expect(known.has(s.intake!)).toBe(true);
    }
  });
  it("opens exactly the services a client can order at sign-up", () => {
    expect(SERVICE_CHATS.filter((s) => s.open).map((s) => s.intake)
      .sort()).toEqual([...MARKETING_SIGNUP_SERVICES].sort());
    expect(ids((s) => s.open)).toEqual(ids((s) => s.launch));
  });
  it("gives each route, and none for an unknown or later service", () => {
    expect(chatRouteOf("logo")).toBe("/client/chat?service=logo");
    expect(chatRouteOf("ugc")).toBeNull();
    expect(chatRouteOf("nope")).toBeNull();
    expect(serviceChat("social-content")?.open).toBe(true);
    expect(serviceChat("organic-social")?.id).toBe("social-content");
  });
  it("is where the guard sends a request for another service", () => {
    const c = classifyChange("I also want a logo");
    expect(c).toEqual({ kind: "service", service: "logo" });
    expect(chatRouteOf(c.service!)).toContain("service=logo");
    expect(classifyChange("Add SEO too").service).toBe("seo-geo");
    expect(classifyChange("Please also run a campaign").service)
      .toBe("social-campaigns");
    expect(classifyChange("We want photography too").service)
      .toBe("photography");
  });
});

describe("a chat for the service asked for", () => {
  it("starts for the service named, not only the website", async () => {
    const ports = marketingMemoryHost({
      start: "2026-12-16T09:00:00.000Z" }).ports;
    const agent = async () => ({ say: "Tell me about your posts." });
    const r = await chatAct(ports, { agent, reviewer: noChatReviewer },
      { kind: "start", client: "demo-bakery", order: "o-1",
        service: "organic-social" });
    expect(r.ok).toBe(true);
    expect((await chatView(ports, "demo-bakery", "organic-social"))
      ?.service)
      .toBe("organic-social");
  });
});
