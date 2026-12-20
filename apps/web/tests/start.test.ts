import { describe, expect, it } from "vitest";
import { startTarget } from "../src/lib/start-route";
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
  it("keeps the service a button named, and drops an unknown one", () => {
    expect(startTarget({ signedIn: true, service: "logo" }))
      .toBe("/client?service=logo");
    expect(startTarget({ signedIn: false, service: "social-content" }))
      .toContain("service=social-content");
    expect(startTarget({ signedIn: true, service: "bank" }))
      .toBe("/client");
  });
});
