// A first week with nothing counted still draws: no chart may write a
// number that is not one.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarketingProvider } from "../src";
import { ElFunnel, ElRanked } from "../src/elements/charts/bars";
import { ElScatter } from "../src/elements/charts/shapes";

const data = [{ label: "a", value: 0 }, { label: "b", value: 0 }];
const html = (n: React.ReactElement) => renderToStaticMarkup(
  <MarketingProvider>{n}</MarketingProvider>);

describe("charts of zeros", () => {
  it.each([["ranked", <ElRanked title="t" unit="u" data={data} />],
    ["funnel", <ElFunnel title="t" unit="u" data={data} />],
    ["bubbles", <ElScatter title="t" xName="x" yName="y" sizeName="s"
      data={[{ label: "a", x: 0, y: 0, size: 0 }]} />]] as const)(
    "%s writes only numbers", (_, chart) => {
      expect(html(chart)).not.toMatch(/NaN|Infinity/);
    });
});
