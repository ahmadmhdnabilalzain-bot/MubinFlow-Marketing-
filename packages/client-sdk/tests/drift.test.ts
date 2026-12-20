import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ROUTES } from "@payroll/marketing-client-api";
import { createClient, OPERATIONS, ROUTE_TABLE } from "../src";
import { findDrift } from "../src/drift";
import { tableSource } from "../src/table-source";
import { FIXTURES } from "./fixtures";
import { setup, signedIn } from "./helpers";

const FNS = Object.keys(createClient({ baseUrl: "http://x" }));
const PLAIN = ["isSignedIn", "onAuthChange"];
const gen = path.resolve(import.meta.dirname, "../src/routes.gen.ts");

describe("the SDK and the route table cannot drift", () => {
  it("routes.gen.ts is exactly what the route table makes", () => {
    expect(readFileSync(gen, "utf8")).toBe(tableSource(ROUTES));
  });
  it("finds no drift in the real table", () => {
    expect(findDrift(ROUTES, ROUTE_TABLE, OPERATIONS, FNS, PLAIN))
      .toEqual([]);
  });
  it("catches a planted endpoint the SDK does not have", () => {
    const planted = [...ROUTES, { ...ROUTES[0]!, id: "invoices",
      path: "/invoices" }];
    const d = findDrift(planted, ROUTE_TABLE, OPERATIONS, FNS, PLAIN);
    expect(d.map((x) => [x.kind, x.id])).toEqual([
      ["missing-from-table", "invoices"], ["no-function", "invoices"]]);
  });
  it("catches a route that changed shape", () => {
    const changed = ROUTES.map((r) => r.id === "say"
      ? { ...r, path: "/messages/send" } : r);
    expect(findDrift(changed, ROUTE_TABLE, OPERATIONS, FNS, PLAIN)
      .map((x) => [x.kind, x.id])).toEqual([["changed", "say"]]);
  });
  it("catches a removed route and a function with no route", () => {
    const fewer = ROUTES.filter((r) => r.id !== "notes");
    const kinds = findDrift(fewer, ROUTE_TABLE, OPERATIONS, FNS, PLAIN)
      .map((x) => `${x.kind}:${x.id}`);
    expect(kinds).toEqual(["stale-in-table:notes"]);
    const ops = { ...OPERATIONS } as Record<string, string>;
    delete ops["notes"];
    expect(findDrift(ROUTES, ROUTE_TABLE, ops, FNS, PLAIN)
      .map((x) => `${x.kind}:${x.id}`)).toEqual([
      "no-function:notes", "orphan-function:notes"]);
  });
  it("matches the published OpenAPI file", () => {
    const doc = JSON.parse(readFileSync(path.resolve(import.meta.dirname,
      "../../../docs/api/client-v1.json"), "utf8"));
    const ids = Object.values(doc.paths).flatMap((p: any) =>
      Object.values(p).map((op: any) => op.operationId)).sort();
    expect(ids).toEqual(ROUTE_TABLE.map((r) => r.id).sort());
  });
});

describe("the mock server is the route table", () => {
  it("has a fixture that fits each route's response schema", () => {
    for (const r of ROUTES) {
      if (r.id === "token" || r.id === "refresh" || r.id === "devices") {
        continue; // minted by the mock itself, parsed in auth tests
      }
      expect(() => r.response.parse(FIXTURES[r.id]), r.id).not.toThrow();
    }
  });
  it("is reached by every SDK function on its own route", async () => {
    const { client, api } = await signedIn();
    const calls: Record<string, () => Promise<unknown>> = {
      me: () => client.me(), home: () => client.home(),
      orders: () => client.orders(), order: () => client.order("o 1"),
      questions: () => client.questions(),
      answer: () => client.answer({ name: "x" }),
      reports: () => client.reports(90), accounts: () => client.accounts(),
      messages: () => client.messages(), say: () => client.say("hi"),
      confirm: () => client.confirmBrief("yes"), notes: () => client.notes(),
      devices: () => client.devices(),
      "device-end": () => client.endDevice("dev_none"),
    };
    for (const r of ROUTES.filter((x) => x.auth === "seat")) {
      api.seen.length = 0;
      await calls[r.id]!();
      const hit = api.seen.at(-1)!;
      const want = r.path.replace("{id}", encodeURIComponent(
        r.id === "order" ? "o 1" : "dev_none")) +
        (r.id === "reports" ? "?span=90" : "");
      expect([hit.method, hit.path], r.id).toEqual([r.method, want]);
    }
  });
  it("reaches the four sign-in routes", async () => {
    const { client, api } = setup();
    await client.requestCode("a@b.example");
    await client.verifyCode("a@b.example", "123456");
    await client.refresh();
    await client.signOut();
    expect(api.seen.map((s) => s.path)).toEqual(["/auth/code",
      "/auth/token", "/auth/refresh", "/auth/revoke"]);
  });
});
