import { describe, expect, it } from "vitest";
import { checkStaging, protectedStagingFiles, testModesOk } from "../src";
import { on, reply, scripted } from "./kit";

const URL = "https://staging.demobakery.example/";
const auth = "Basic cmV2aWV3ZXI6cGFzcw==";
const withAuth = (answer: ReturnType<typeof reply>) =>
  (r: { headers: Record<string, string> }) =>
    r.headers["authorization"] === auth ? answer : reply(401);

describe("protected staging", () => {
  it("writes a password file, a noindex header and a robots stop", () => {
    const f = protectedStagingFiles("reviewer", "pass", "/h/.htpasswd");
    const names = f.map((x) => x.path);
    expect(names).toEqual([".htaccess", ".htpasswd", "robots.txt"]);
    const t = (p: string) => new TextDecoder().decode(
      f.find((x) => x.path === p)?.bytes);
    expect(t(".htaccess")).toContain("X-Robots-Tag");
    expect(t(".htaccess")).toContain("AuthUserFile /h/.htpasswd");
    expect(t(".htpasswd")).not.toContain("pass\n");
    expect(t("robots.txt")).toContain("Disallow: /");
  });
  it("passes when a visitor is stopped and the page says noindex",
    async () => {
      const { http } = scripted((r) => on("GET", "staging", withAuth(
        reply(200, "<p>hi</p>", { "x-robots-tag": "noindex" })))(r)
        ?? undefined);
      const r = await checkStaging(http, { url: URL, reviewAuth: auth });
      expect(r).toMatchObject({ ok: true, protectedBy: "password" });
    });
  it("passes on a robots meta tag as well", async () => {
    const { http } = scripted((r) => withAuth(reply(200,
      '<meta name="robots" content="noindex,nofollow">'))(r));
    expect(await checkStaging(http, { url: URL, reviewAuth: auth }))
      .toMatchObject({ ok: true });
  });
  it("stops when a visitor can read it", async () => {
    const { http } = scripted(() => reply(200, "open"));
    expect(await checkStaging(http, { url: URL, reviewAuth: auth }))
      .toMatchObject({ ok: false, code: "staging-reachable" });
  });
  it("stops when the review login does not open it", async () => {
    const { http } = scripted(() => reply(401));
    expect(await checkStaging(http, { url: URL, reviewAuth: auth }))
      .toMatchObject({ ok: false, code: "staging-unreadable" });
  });
  it("stops when it could be indexed", async () => {
    const { http } = scripted(withAuth(reply(200, "<p>hi</p>")));
    expect(await checkStaging(http, { url: URL, reviewAuth: auth }))
      .toMatchObject({ ok: false, code: "staging-indexable" });
  });
  it("keeps payments and mail in test mode", () => {
    expect(testModesOk({ payments: "test", mail: "none" }).ok).toBe(true);
    expect(testModesOk({ payments: "live", mail: "test" }))
      .toMatchObject({ ok: false, code: "staging-not-in-test-mode" });
  });
});
