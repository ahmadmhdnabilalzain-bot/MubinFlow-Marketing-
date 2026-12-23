import { describe, expect, it } from "vitest";
import { captureTokens } from "../src";

const PUBLIC = "http://93.184.216.34/";
const role = () => ({ family: "Georgia", families: ["Georgia"],
  sizes: [16], weights: [400], share: 1 });
const brand = { colour: { page: "#ffffff", background: "#0a3d62",
  text: "#222222", accent: "#e55039", palette: [] }, font: { headings: role(),
  body: role(), buttons: role() },
buttons: [], radius: { common: [] }, spacing: { values: [], base: 8 } };

const seen = () => {
  const captured: string[] = [];
  return { captured, capture: async (u: string) => {
    captured.push(u);
    return { ok: true as const, manifest: { brand, notes: [] } };
  } };
};

const answers = (pages: Record<string, () => Response>) => {
  const asked: string[] = [];
  const send = (async (u: string | URL) => {
    asked.push(String(u));
    return pages[String(u)]?.() ?? new Response("", { status: 404 });
  }) as typeof fetch;
  return { asked, send };
};

const page = (body: string) => () => new Response(body,
  { headers: { "content-type": "text/html" } });

describe("the brand capture of a typed address", () => {
  it.each(["http://127.0.0.1/", "http://10.1.2.3/", "http://localhost/",
    "http://169.254.169.254/latest/meta-data/", "http://[::1]/",
    "http://[fd00::1]/", "http://metadata.google.internal/",
    "file:///etc/hosts"])("is refused before anything is opened: %s",
    async (url) => {
      const s = seen(), a = answers({});
      await expect(captureTokens(url, { capture: s.capture, send: a.send,
        gapMs: 0 })).rejects.toThrow(/refused/);
      expect([...s.captured, ...a.asked]).toEqual([]);
    });

  it("is refused when a redirect leads inside", async () => {
    const s = seen(), a = answers({ [PUBLIC]: () => new Response(null,
      { status: 302, headers: { location: "http://169.254.169.254/" } }) });
    await expect(captureTokens(PUBLIC, { capture: s.capture, send: a.send,
      gapMs: 0 })).rejects.toThrow(/refused/);
    expect(a.asked).toEqual([PUBLIC]);
  });

  it("stops following after five redirects", async () => {
    const s = seen(), a = answers({ [PUBLIC]: () => new Response(null,
      { status: 302, headers: { location: PUBLIC } }) });
    await expect(captureTokens(PUBLIC, { capture: s.capture, send: a.send,
      gapMs: 0 })).rejects.toThrow(/redirects/);
    expect(a.asked).toHaveLength(6);
  });

  it("leaves out a stylesheet over the size limit and says so", async () => {
    const s = seen(), a = answers({
      [PUBLIC]: page('<link rel="stylesheet" href="/big.css">'),
      [`${PUBLIC}big.css`]: page("a{}".repeat(600_000)) });
    const r = await captureTokens(PUBLIC, { capture: s.capture,
      send: a.send, gapMs: 0 });
    expect(r.notes.join(" ")).toMatch(/big\.css.*left out/);
  });
});
