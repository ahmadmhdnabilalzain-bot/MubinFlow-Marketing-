// Round 6 home rules: the next piece stands in a frame on the hero's
// ledge, the figures are a wide line per target, the doors are cards
// with an icon, and a wide line's last dot is not clipped.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Spark } from "../src/components/client/spark";

const src = (f: string) => readFileSync(`src/${f}`, "utf8");

describe("the client home", () => {
  const page = src("app/client/page.tsx");
  it("shows the next piece in a frame on the ledge", () => {
    expect(page).toContain("pieceUrl(seat.client, cover)");
    expect(page).toContain('className="ledge"');
  });
  it("sets the figures as a wide line per target, and the doors", () => {
    expect(page).toContain("<FigureLines");
    expect(page).toContain("<Doors");
    expect(src("components/client/home-bands.tsx"))
      .toContain("<Spark label={c.name} values={c.values} wide />");
  });
  it("gives every door an icon and a stable test id", () => {
    const bands = src("components/client/home-bands.tsx");
    expect(bands).toContain("<r.Icon");
    expect(bands).toContain("data-testid={`tile-");
  });
  it("does not clip the last dot of a wide line", () => {
    const html = renderToStaticMarkup(<Spark label="r" wide
      values={[1, 2, 3, 4]} />);
    expect(html).toContain('viewBox="0 0 330 96"');
    expect(html).toContain("overflow-visible");
    expect(html).toContain("<circle");
  });
});
