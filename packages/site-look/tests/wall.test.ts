// The sign-in wall by its address. LinkedIn sends a stranger to
// `/authwall`; a page sent there is not seen, whatever it shows.
import type { Page } from "playwright-core";
import { describe, expect, it } from "vitest";
import { signInWall } from "../src/wall";

const at = (url: string) => ({ url: () => url,
  evaluate: async () => null }) as unknown as Page;

describe("a sign-in wall by its address", () => {
  it("knows LinkedIn's authwall", async () => {
    expect(await signInWall(at("https://www.linkedin.com/authwall?x=1"),
      200, "https://www.linkedin.com/company/dune"))
      .toContain("sign-in");
  });

  it("leaves a page that only reads like it", async () => {
    expect(await signInWall(at("https://x.example/authority"), 200,
      "https://x.example/authority")).toBeNull();
  });
});
