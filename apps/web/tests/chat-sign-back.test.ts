// A sign-in that ran out leads back to the chat asked for (LEDGER 5bz).
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as signBack } from "../src/app/sign-back/route";
import { proxy } from "../src/proxy";

const back = (path: string, cookie = "") => {
  const res = proxy(new NextRequest(`http://localhost${path}`,
    { headers: cookie ? { cookie } : {} }));
  if (!(res instanceof NextResponse)) throw new Error("no page answer");
  return res.cookies.get("mf_back")?.value;
};

describe("signing in again leads back to the chat", () => {
  it.each(["/client/chat?service=website", "/client/job/J1",
    "/client/job/J1/concepts"])("keeps %s when signed out", (p) => {
    expect(back(p)).toBe(p);
  });
  it("keeps nothing for a signed-in person", () => {
    expect(back("/client/chat", "mf_session=s")).toBeUndefined();
  });
  it("keeps nothing for other pages", () => {
    expect(back("/client/orders")).toBeUndefined();
    expect(back("/")).toBeUndefined();
  });
});

// the cookie is still there but the session is not: the page learns
// which chat was asked for, and the way to sign-in keeps it
describe("a session that died with its cookie in place", () => {
  const passed = (path: string, headers: Record<string, string>) => {
    const res = proxy(new NextRequest(`http://localhost${path}`,
      { headers }));
    return res.headers.get("x-middleware-request-x-mf-back");
  };
  it.each(["/client", "/client/chat?service=website", "/client/orders",
    "/client/messages", "/client/job/J1"])(
    "is told %s was asked for, never a caller's own word", (p) => {
      expect(passed(p, { cookie: "mf_session=old",
        "x-mf-back": "https://evil.example" })).toBe(p);
    });
  it("passes nothing on for a page outside the client's", () => {
    for (const p of ["/team/queue", "/clients", "/"]) {
      expect(passed(p, { cookie: "mf_session=old",
        "x-mf-back": "https://evil.example" })).toBeNull();
    }
  });
  it("goes to sign-in with the chat kept", () => {
    const res = signBack(new NextRequest(
      "http://localhost/sign-back?to=%2Fclient%2Fjob%2FJ1"));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toMatch(/\/sign-in$/);
    expect(res.cookies.get("mf_back")?.value).toBe("/client/job/J1");
  });
  it("keeps no address outside the client's chats", () => {
    const res = signBack(new NextRequest(
      "http://localhost/sign-back?to=%2F%2Fevil.example"));
    expect(res.cookies.get("mf_back")).toBeUndefined();
  });
});
