"use client";
// Shows a watermarked preview and never exposes the file (LEDGER 4kv).
// The picture is drawn on a canvas from tiles that are fetched with a
// short-lived signed link held in a header: no image tag, no direct address
// in the page, nothing to save with right-click or drag. Right-click,
// drag and text selection are blocked. Screenshots stay possible: the
// visible and invisible marks in the preview are the protection, not
// this component.
import { useEffect, useRef, useState } from "react";
import { PREVIEW_TOKEN_HEADER } from "../../lib/preview-header";

export type PreviewViewerProps = {
  /** The address that serves one tile: `${tileUrl}?i=<n>`. */
  tileUrl: string;
  /** The signed link, sent in a header and never put in an address. */
  token: string;
  width: number; height: number; cols: number; rows: number;
  label: string;
};

export { PREVIEW_TOKEN_HEADER };

/** The default handler of events that would offer the picture to save. */
export const blockSave = (e: { preventDefault: () => void }) =>
  e.preventDefault();

export function PreviewViewer(p: PreviewViewerProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let live = true;
    const tw = Math.ceil(p.width / p.cols);
    const th = Math.ceil(p.height / p.rows);
    const draw = async (i: number) => {
      const r = await fetch(`${p.tileUrl}?i=${i}`, { cache: "no-store",
        headers: { [PREVIEW_TOKEN_HEADER]: p.token } });
      if (!r.ok) throw new Error(`tile ${i}: ${r.status}`);
      const bmp = await createImageBitmap(await r.blob());
      if (live) ctx.drawImage(bmp, (i % p.cols) * tw,
        Math.floor(i / p.cols) * th);
      bmp.close();
    };
    Promise.all(Array.from({ length: p.cols * p.rows }, (_x, i) => draw(i)))
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [p.tileUrl, p.token, p.width, p.height, p.cols, p.rows]);
  return <div onContextMenu={blockSave} onDragStart={blockSave}
    className="select-none" style={{ userSelect: "none",
      WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
    <canvas ref={ref} width={p.width} height={p.height} role="img"
      aria-label={p.label} draggable={false} onContextMenu={blockSave}
      onDragStart={blockSave}
      style={{ width: "100%", height: "auto", pointerEvents: "auto" }} />
    {failed ? <p role="alert">{p.label}</p> : null}
  </div>;
}
