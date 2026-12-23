import { describe, expect, it } from "vitest";
import { deviceSvg } from "../src/device";
import { faviconSvg } from "../src/favicon";
import { layout } from "../src/lockups";
import { lockupSvg } from "../src/svg";
import { squareSvg } from "../src/art";
import { sidra } from "./brands";

const id = { ...sidra, name: "Noor & <Sons>" };

describe("a brand name with markup characters", () => {
  it("is written as text in every SVG title", () => {
    const out = [faviconSvg(id), squareSvg(`${id.name} icon`, 10, [], () => ""),
      lockupSvg(id, layout(id, "mark"), "colour"),
      deviceSvg(id, "tile", 200, 200,
        "#FFFFFF")];
    for (const s of out) {
      expect(s).toContain("Noor &amp; &lt;Sons&gt;");
      expect(s).not.toContain("<Sons>");
    }
  });
});
