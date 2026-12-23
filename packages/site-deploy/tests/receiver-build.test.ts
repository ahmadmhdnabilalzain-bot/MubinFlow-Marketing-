// A build sent to the receiver is still seen to have a form, and the
// go-live check asks the receiver itself.
import { describe, expect, it } from "vitest";
import { formActions, formServerFaults } from "../src/form-server";
import { receiverFiles } from "../src/receiver-build";
import type { Http } from "../src/http";

const page = (s: string) => [{ path: "c.html",
  bytes: new TextEncoder().encode(s) }];

describe("a site sent to the receiver", () => {
  it("is asked at the receiver's own address", async () => {
    const out = receiverFiles(page(
      `<form action="/api/forms/contact" method="post"></form>`),
    { base: "https://app.example.ae/marketing", site: "mf-1" });
    const to = "https://app.example.ae/marketing/forms/mf-1/contact";
    expect(formActions(out)).toEqual([to]);
    const asked: string[] = [];
    const http: Http = async (r) => {
      asked.push(r.url);
      return { status: 200, headers: {}, body: new TextEncoder().encode(
        JSON.stringify({ handler: "mf-form-server", ready: true,
          missing: [] })) };
    };
    expect(await formServerFaults(http, "https://their.example.ae",
      formActions(out))).toEqual([]);
    expect(asked).toEqual([to]);
  });
});
