// We never put a client's website on their host (4qt, 4rx, 4rz): only
// our own site's order goes live, on the owner's yes.
import { OWN_SITE_ORDER } from "../src/own-site";
import { describe, expect, it } from "vitest";
import { goLive, goLiveElsewhere, type DeployOptions }
  from "../src";
import { goLiveSite } from "../src/launch";

const touched: string[] = [];
const trap = <T>(): T => new Proxy({}, { get: (_t, k) => {
  touched.push(String(k));
  return () => undefined;
} }) as T;
type In = Parameters<typeof goLive>[1];
type Site = Parameters<typeof goLiveSite>[0];
type Else = Parameters<typeof goLiveElsewhere>[0];
const WRONG = [undefined,
  { order: "bakery-7", ownerYes: "2026-12-24T00:00:00Z" },
  { order: OWN_SITE_ORDER, ownerYes: " " }];

describe("a client's website", () => {
  it.each(WRONG)("is never put live by any door (%o)", async (own) => {
    const input = (own ? { own } : {}) as unknown;
    const no = { ok: false, code: "client-site", next: "client" };
    expect(await goLive(trap<DeployOptions>(), input as In))
      .toMatchObject(no);
    expect(await goLiveSite(input as Site)).toMatchObject(no);
    expect(await goLiveElsewhere(input as Else)).toMatchObject(no);
    expect(touched).toEqual([]);
  });
});
