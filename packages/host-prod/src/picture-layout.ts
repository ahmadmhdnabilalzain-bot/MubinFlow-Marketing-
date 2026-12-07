// The studio's re-render for a picture's layout: a composition the
// client holds (a stored request sheet) is drawn again at the canvas
// of a ratio the plan designed, and the still comes back as the
// lossless PNG the studio's page draws (no film is made). A
// composition already of that ratio keeps its own canvas; any other
// is given the wanted canvas, its safe margins scaled with it.
import type { MarketingPorts } from "@payroll/marketing/marketing";
import type { LayoutRender } from "@payroll/marketing-finish";

type Canvas = { width: number; height: number };
type Safe = Record<string, number>;
type Comp = { canvas: Canvas; safe?: Safe };
type Sheet = { route: string; source: string; files: unknown[] };

const no = (message: string) => ({ ok: false as const, message });

function resized(c: Comp, w: number, h: number): Comp {
  const v = w / h;
  if (Math.abs(c.canvas.width / c.canvas.height - v) / v <= 0.005) return c;
  const kx = w / c.canvas.width, ky = h / c.canvas.height;
  const safe = c.safe && Object.fromEntries(Object.entries(c.safe).map(
    ([k, n]) => [k, Math.round(n * (k === "top" || k === "bottom" ? ky
      : kx))]));
  return { ...c, canvas: { ...c.canvas, width: w, height: h },
    ...(safe ? { safe } : {}) };
}

/** The layout renderer of a host that holds a studio. */
export function layoutOver(ports: Pick<MarketingPorts, "files" |
  "media">): LayoutRender {
  return async (client, ref, q) => {
    const f = await ports.files.read(client, ref);
    if (!f.ok) return no(`the composition: ${f.message}`);
    let sheet: Sheet; let comp: Comp;
    try {
      sheet = JSON.parse(new TextDecoder().decode(f.bytes)) as Sheet;
      comp = JSON.parse(sheet.source) as Comp;
    } catch { return no("the composition is not a request sheet"); }
    if (sheet.route !== "composition") return no("only a composition is "
      + "drawn again at another ratio");
    const put = await ports.files.put(client, { purpose: "request-sheet",
      extension: "json", bytes: new TextEncoder().encode(JSON.stringify(
        { ...sheet, source: JSON.stringify(resized(comp, q.width,
          q.height)) })) });
    if (!put.ok) return no(put.message);
    const r = await ports.media.renderPiece(client, { piece: q.piece,
      route: "composition", source: put.ref, mode: "stills",
      times: [q.at] });
    const still = r.ok ? r.rendered.frames[0] : undefined;
    if (!r.ok || !still) return no(r.ok ? "the studio made no still"
      : r.message);
    const png = await ports.files.read(client, still.ref);
    return png.ok ? { ok: true, bytes: png.bytes } : no(png.message);
  };
}
