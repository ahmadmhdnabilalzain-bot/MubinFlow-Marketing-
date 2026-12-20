import { describe, expect, it } from "vitest";
import {
  MARKETING_INTAKE_SERVICES, MARKETING_SIGNUP_SERVICES,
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
  it("names every service of the module once, EN and AR", () => {
    expect(SERVICE_CHATS.map((s) => s.id).sort()).toEqual(
      [...MARKETING_INTAKE_SERVICES].sort());
    for (const s of SERVICE_CHATS) {
      expect(s.name.en.length).toBeGreaterThan(2);
      expect(/[\u0600-\u06FF]/.test(s.name.ar)).toBe(true);
      expect(s.route).toBe(`/client/chat?service=${s.id}`);
    }
  });
  it("is the module's own list of services", () => {
    const ids = new Set(services.services.map((s) => s.id));
    for (const s of SERVICE_CHATS) expect(ids.has(s.id)).toBe(true);
  });
  it("opens exactly the services a client can order at sign-up", () => {
    expect(SERVICE_CHATS.filter((s) => s.open).map((s) => s.id).sort())
      .toEqual([...MARKETING_SIGNUP_SERVICES].sort());
  });
  it("gives each service its route, and none for an unknown one", () => {
    expect(chatRouteOf("logo-identity"))
      .toBe("/client/chat?service=logo-identity");
    expect(serviceChat("organic-social")?.open).toBe(false);
    expect(chatRouteOf("nope")).toBeNull();
  });
  it("is what the guard sends a request for another service to", () => {
    const c = classifyChange("I also want a logo");
    expect(c).toEqual({ kind: "service", service: "logo-identity" });
    expect(chatRouteOf(c.service!)).toContain("service=logo-identity");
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
    expect((await chatView(ports, "demo-bakery"))?.service)
      .toBe("organic-social");
  });
});
