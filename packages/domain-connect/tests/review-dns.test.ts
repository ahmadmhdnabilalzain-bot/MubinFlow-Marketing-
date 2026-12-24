// Review of the settled code: nothing of ours writes a client's DNS
// (LEDGER 4rz), so no writer is left to call.
import { describe, expect, it } from "vitest";
import * as pkg from "../src";

describe("no road writes a client's DNS", () => {
  it("exports no Cloudflare writer", () => {
    expect(Object.keys(pkg).filter((k) =>
      /ConnectCloudflare|PutBackCloudflare|CfVerify|CfZone|CF_API/.test(k)))
      .toEqual([]);
  });
});
