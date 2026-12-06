import { describe, expect, it } from "vitest";
import { cleanEnv } from "../src/env";

describe("the client's environment", () => {
  it("keeps the allowlist and drops the host's session and account", () => {
    const e = cleanEnv({ PATH: "/bin", HOME: "/h", HTTPS_PROXY: "p",
      CLAUDE_CODE_USER_EMAIL: "a@b.example", CLAUDE_CODE_REMOTE: "true",
      CLAUDE_SESSION_INGRESS_TOKEN_FILE: "/t", FOO: "1" });
    expect(e).toEqual({ PATH: "/bin", HOME: "/h", HTTPS_PROXY: "p" });
  });
  it("adds what the caller names, last", () => {
    expect(cleanEnv({ HOME: "/h" }, { HOME: "/x", A: "1" }))
      .toEqual({ HOME: "/x", A: "1" });
  });
});
