// Review of the film code: the sandbox render asks no film above 1080p.
import { describe, expect, it } from "vitest";
import { MarketingMediaRenderInput } from "../src/marketing-tools-media";

const ask = (mode: string, width: number, height: number) =>
  MarketingMediaRenderInput.safeParse({ piece: "rim-202612-001",
    route: "composition", source: "x", mode,
    size: { width, height } });
const messages = (r: ReturnType<typeof ask>) =>
  (r.error?.issues ?? []).map((i) => i.message).join();

describe("a render asked as a film", () => {
  it.each(["draft", "final"])("in %s takes no 4K", (mode) => {
    expect(messages(ask(mode, 3840, 2160))).toMatch(/1080p or 720p/);
    expect(messages(ask(mode, 1080, 1920))).not.toMatch(/1080p or 720p/);
  });
  it("leaves stills alone", () => {
    expect(messages(ask("stills", 2160, 2160))).not.toMatch(/1080p/);
  });
});
