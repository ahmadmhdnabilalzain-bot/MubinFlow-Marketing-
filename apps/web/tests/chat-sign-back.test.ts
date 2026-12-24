// A sign-in that ran out leads back to the chat asked for (LEDGER 5bz).
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, it } from "vitest";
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
