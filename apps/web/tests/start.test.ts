import { describe, expect, it } from "vitest";
import { signUpLanding, startTarget } from "../src/lib/start-route";
import { tabOn } from "../src/components/client/tabs";

describe("/start sends each person the right way", () => {
  it("signed in goes to the client area", () => {
    expect(startTarget({ signedIn: true })).toBe("/client");
  });
  it("signed in keeps the language", () => {
    expect(startTarget({ signedIn: true, lang: "ar" }))
      .toBe("/client?lang=ar");
  });
  it("signed out goes to sign-up with next and the language", () => {
    expect(startTarget({ signedIn: false, lang: "ar" }))
      .toBe("/sign-up?next=%2Fclient&lang=ar");
    expect(startTarget({ signedIn: false, lang: "en" }))
      .toBe("/sign-up?next=%2Fclient&lang=en");
  });
  it("ignores an unknown language", () => {
    expect(startTarget({ signedIn: false, lang: "fr" }))
      .toBe("/sign-up?next=%2Fclient");
  });
  it("keeps a safe next and drops an unsafe one", () => {
    expect(startTarget({ signedIn: false, next: "/client/orders" }))
      .toBe("/sign-up?next=%2Fclient%2Forders");
    expect(startTarget({ signedIn: true, next: "/client/orders" }))
      .toBe("/client/orders");
    for (const bad of ["//evil.example", "https://evil.example", "\\x"]) {
      expect(startTarget({ signedIn: false, next: bad }))
        .toBe("/sign-up?next=%2Fclient");
    }
  });
  it("sends a team member who is not the owner to the queue", () => {
    expect(startTarget({ signedIn: true, team: true }))
      .toBe("/team/queue");
  });
  it("sends our own staff to the owner's side", () => {
    expect(startTarget({ signedIn: true, operator: true }))
      .toBe("/owner");
  });
});

describe("the tab bar marks the right tab", () => {
  it("Home only on its own address", () => {
    expect(tabOn("/client", "/client")).toBe(true);
    expect(tabOn("/client/orders", "/client")).toBe(false);
  });
  it("Account also covers the places it lists", () => {
    const also = ["/client/waiting", "/client/figures"];
    expect(tabOn("/client/figures", "/client/account", also)).toBe(true);
    expect(tabOn("/client/orders", "/client/account", also)).toBe(false);
    expect(tabOn("/client/chat", "/client/chat")).toBe(true);
  });
  it("lands a named service in its own chat, signed in or not", () => {
    expect(startTarget({ signedIn: true, service: "logo" }))
      .toBe("/client/chat?service=logo");
    expect(startTarget({ signedIn: true, service: "seo-geo", lang: "ar" }))
      .toBe("/client/chat?service=seo-geo&lang=ar");
    const out = startTarget({ signedIn: false, service: "social-content" });
    expect(out).toBe("/sign-up?next=%2Fclient%2Fchat%3Fservice%3D"
      + "social-content");
  });
  it("sends a service of every launch chat to its route", () => {
    for (const id of ["website", "logo", "social-content", "seo-geo",
      "social-campaigns"]) {
      expect(startTarget({ signedIn: true, service: id }))
        .toBe(`/client/chat?service=${id}`);
    }
  });
  it("drops an unknown service and one with no chat yet", () => {
    expect(startTarget({ signedIn: true, service: "bank" }))
      .toBe("/client");
    expect(startTarget({ signedIn: true, service: "ugc" })).toBe("/client");
  });
  it("lets a named place win over the service's chat", () => {
    expect(startTarget({ signedIn: true, service: "logo",
      next: "/client/orders" })).toBe("/client/orders");
  });
});

describe("a sign-up started for a service ends in that service's chat", () => {
  it("keeps only a service chat route", () => {
    expect(signUpLanding("/client/chat?service=logo"))
      .toBe("/client/chat?service=logo");
    expect(signUpLanding("/client")).toBeNull();
    expect(signUpLanding("//evil.example")).toBeNull();
    expect(signUpLanding("/client/chat?service=bank")).toBeNull();
    expect(signUpLanding(null)).toBeNull();
  });
  it("what /start builds for a service is what sign-up keeps", () => {
    const to = startTarget({ signedIn: false, service: "seo-geo" });
    const next = new URL(to, "http://x").searchParams.get("next");
    expect(signUpLanding(next)).toBe("/client/chat?service=seo-geo");
  });
});

