// The tracking overlay's SVG stays well formed whatever a label says.
import { describe, expect, it } from "vitest";
import { trackingMarkers } from "../src/tracking";

const data = new Uint8ClampedArray(64 * 64 * 4).fill(10);
for (let y = 16; y < 40; y++)
  for (let x = 16; x < 40; x++)
    data.set([250, 250, 250, 255], (y * 64 + x) * 4);

describe("tracking marker labels", () => {
  it("escapes the label", () => {
    const r = trackingMarkers({ width: 64, height: 64, data } as never,
      { labels: ['A&B <x> "y"'], colour: '#ffffff', markers: ["label"] });
    expect(r.svg).toContain("A&amp;B &lt;x&gt; &quot;y&quot;");
    expect(r.svg).not.toContain("<x>");
  });
});
