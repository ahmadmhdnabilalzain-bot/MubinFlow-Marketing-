import { useId, useState } from "react";
import { MarketingArt } from "../art";
import { useMarketing } from "../context";
import { MarketingSection } from "../primitives";
import { MarketingDialog } from "./overlay";

export type MarketingPicture = { id: string; label: string;
  seed: number; caption?: string };

/** Thumbnails that open larger in a dialog. */
export function MarketingGalleryGrid(p: { title: string;
  items: MarketingPicture[] }) {
  const { t } = useMarketing();
  const [open, setOpen] = useState<MarketingPicture | null>(null);
  return (
    <MarketingSection title={p.title}>
      <ul className="mf-gallery">
        {p.items.map((it) => (
          <li key={it.id}>
            <button type="button" aria-haspopup="dialog"
              onClick={() => setOpen(it)}>
              <MarketingArt seed={it.seed} label={it.label} />
              <span className="mf-sr">{t.zoom}</span>
            </button>
          </li>
        ))}
      </ul>
      <MarketingDialog open={open !== null} onClose={() => setOpen(null)}
        title={open?.label ?? p.title}>
        {open ? <figure className="mf-lightbox">
          <MarketingArt seed={open.seed} label={open.label} />
          {open.caption ? <figcaption>{open.caption}</figcaption> : null}
        </figure> : null}
      </MarketingDialog>
    </MarketingSection>
  );
}

export type MarketingBeforeAfterProps = { title: string;
  beforeSeed: number; afterSeed: number; beforeLabel: string;
  afterLabel: string };

/** Drag or use arrow keys to wipe between two pictures. */
export function MarketingBeforeAfter(p: MarketingBeforeAfterProps) {
  const { t, dir } = useMarketing();
  const [v, setV] = useState(50);
  const id = useId();
  return (
    <MarketingSection title={p.title}>
      <div className="mf-ba">
        <div className="mf-ba-layer"><MarketingArt seed={p.afterSeed}
          label={p.afterLabel} /></div>
        <div className="mf-ba-layer mf-ba-top" style={{ clipPath:
          `inset(0 ${100 - v}% 0 0)`, ...(dir === "rtl" ? { clipPath:
          `inset(0 0 0 ${100 - v}%)` } : {}) }}>
          <MarketingArt seed={p.beforeSeed} label={p.beforeLabel} /></div>
        <span className="mf-ba-line" style={{ [dir === "rtl" ? "right"
          : "left"]: `${v}%` }} aria-hidden="true" />
        <label htmlFor={id} className="mf-sr">{t.compare}</label>
        <input id={id} className="mf-ba-range" type="range" min={0}
          max={100} value={v} onChange={(e) => setV(+e.target.value)}
          aria-valuetext={`${t.before} ${v}%`} />
      </div>
      <p className="mf-ba-legend mf-muted"><span>{t.before}</span>
        <span>{t.after}</span></p>
    </MarketingSection>
  );
}
