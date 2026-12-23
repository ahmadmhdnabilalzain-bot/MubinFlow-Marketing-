// Under a base path, `/` and `/health` do not answer 404: each goes to
// the app's own address. At the root there is nothing to add.
import { describe, expect, it } from "vitest";
import config from "../next.config";
import { rootRedirects } from "../src/lib/root-routes";

describe("addresses outside the base path", () => {
  it("sends / and /health to the app under a base path", () => {
    expect(rootRedirects("/marketing")).toEqual([
      { source: "/", destination: "/marketing", permanent: false,
        basePath: false },
      { source: "/health", destination: "/marketing/health",
        permanent: false, basePath: false }]);
  });
  it("adds nothing at the root", () => {
    expect(rootRedirects("")).toEqual([]);
  });
  it("is part of the app's configuration", async () => {
    // the base path in a test run is the default
    expect(await config.redirects!()).toEqual(rootRedirects("/marketing"));
  });
});

describe("the browser's icon request", () => {
  it("is answered by a link in the page, not a 404 at /favicon.ico",
    async () => {
      const { readFileSync, existsSync } = await import("node:fs");
      const layout = readFileSync(new URL("../src/app/layout.tsx",
        import.meta.url), "utf8");
      expect(layout).toMatch(/icons: \{ icon: withBase\("\/icons\//);
      expect(existsSync(new URL("../public/icons/icon-192.png",
        import.meta.url))).toBe(true);
    });
});
