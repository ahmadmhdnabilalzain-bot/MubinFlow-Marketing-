// The demo sign-in is for our own app on this machine, and nothing else.
import { describe, expect, it } from "vitest";
import { demoSignIn, demoSignInAllowed } from "../src/demo-signin";

const ok = { allowLocal: true, demoSignIn: "owner" };

describe("the demo sign-in", () => {
  it("is allowed on localhost with --local and a person", () => {
    expect(demoSignInAllowed("http://localhost:3101/client", ok)).toBe(true);
    expect(demoSignInAllowed("http://127.0.0.1:3000/", ok)).toBe(true);
  });
  it.each([["https://linear.app/", ok], ["https://stripe.com", ok],
    ["http://localhost:3101/", { demoSignIn: "owner" }],
    ["http://localhost:3101/", { allowLocal: true }],
    ["http://localhost.evil.example/", ok]])("is refused for %s %j",
  (u, o) => {
    expect(demoSignInAllowed(u, o)).toBe(false);
  });
  it("throws before any request on a site that is not ours", async () => {
    await expect(demoSignIn({} as never, "https://example.com/", ok, ""))
      .rejects.toThrow(/this machine's own app/);
  });
  it("does nothing when no person was named", async () => {
    await expect(demoSignIn({} as never, "https://example.com/", {}, ""))
      .resolves.toBeUndefined();
  });
});
