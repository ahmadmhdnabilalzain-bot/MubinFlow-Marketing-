import { describe, expect, it } from "vitest";
import { safeSvg } from "../src/svg-guard";

const font = (mime: string) => "<svg><style>@font-face{font-family:W;"
  + `src:url(data:${mime};base64,d09GMg==)}</style></svg>`;

describe("a wordmark that holds its own font", () => {
  it.each(["font/woff2", "application/font-woff",
    "application/x-font-ttf"])("is not refused (%s)", (mime) => {
    expect(safeSvg(font(mime))).toContain("@font-face");
  });

  it("still refuses a page held as data, and an outside font", () => {
    expect(() => safeSvg('<svg><a href="data:text/html,x"/></svg>'))
      .toThrow(/outside/);
    expect(() => safeSvg(font("font/woff2").replace(/data:[^)]*/,
      "https://f.example/a.woff2"))).toThrow(/outside/);
  });
});
