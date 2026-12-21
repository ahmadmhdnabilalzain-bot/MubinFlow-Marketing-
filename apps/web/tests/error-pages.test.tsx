// The error and not-found pages: plain words, a retry, a reference
// code, and never the message or the stack of the error.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GlobalError from "../src/app/global-error";
import { logRequestError } from "../src/server/request-error";
import { readFileSync } from "node:fs";
import { clientGroupShown }
  from "../../../org/client-arabic/lines";

const secret = new Error("db password=hunter2 at /srv/app/x.ts:10");
Object.assign(secret, { digest: "4455667788" });
const html = () => renderToStaticMarkup(
  <GlobalError error={secret as Error & { digest: string }}
    reset={() => undefined} />);

describe("global error page", () => {
  it("shows words, a retry and the reference code", () => {
    const h = html();
    expect(h).toContain("This page did not load");
    expect(h).toContain("Try again");
    expect(h).toContain("4455667788");
    // the Arabic is on the page exactly when its group is shown in
    // Arabic (gated, LEDGER 4me); until then the client reads English
    expect(h.includes('lang="ar"')).toBe(
      clientGroupShown("app-pages.problemTitle"));
  });
  it("never shows the message or the stack", () => {
    const h = html();
    expect(h).not.toContain("hunter2");
    expect(h).not.toContain("/srv/app");
    expect(h).not.toMatch(/at \w+ \(|Error:/);
  });
});

describe("app error files", () => {
  const read = (p: string) => readFileSync(
    new URL(`../src/app/${p}`, import.meta.url), "utf8");
  it("has an app-wide error page, a global one and a not-found page",
    () => {
      expect(read("error.tsx")).toContain('"use client"');
      expect(read("error.tsx")).toContain("Problem");
      expect(read("global-error.tsx")).toContain("<html");
      expect(read("not-found.tsx")).toContain("states.missing");
    });
});

describe("request error log", () => {
  it("writes the id, the code and the route, without the query", () => {
    const out: string[] = [];
    logRequestError(secret, { path: "/client/job/j1?token=abc",
      method: "GET", headers: { "x-request-id": "req-12345678" } },
    { routePath: "/client/job/[id]", routeType: "render" },
    (l) => out.push(l));
    const line = JSON.parse(out[0]!);
    expect(line).toMatchObject({ correlationId: "req-12345678",
      ref: "4455667788", route: "/client/job/[id]", method: "GET",
      path: "/client/job/j1" });
    expect(out[0]).not.toContain("token=abc");
  });
  it("tells one failed render once", () => {
    const e = Object.assign(new Error("again"), { digest: "99887766" });
    const out: string[] = [];
    const req = { path: "/x", method: "GET", headers: {} };
    logRequestError(e, req, {}, (l) => out.push(l));
    expect(logRequestError(e, req, {}, (l) => out.push(l))).toBeNull();
    expect(out).toHaveLength(1);
  });
});
