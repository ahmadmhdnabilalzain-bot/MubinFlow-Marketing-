import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MarketingIcon } from "../icons";
import { useMarketing } from "../context";
import { MarketingHeading } from "../primitives";

export type MarketingDialogProps = { open: boolean; onClose: () => void;
  title: string; children: ReactNode };

/** A modal on the browser's own <dialog>: focus is held inside, Escape
 *  closes, focus goes back to the button that opened it. */
export function MarketingDialog(p: MarketingDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t, lang, dir, mode } = useMarketing();
  const hid = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (p.open && !d.open) d.showModal();
    if (!p.open && d.open) d.close();
  }, [p.open]);
  // Scroll lock: the page behind stays where it is while this is open.
  useEffect(() => {
    if (!p.open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = before; };
  }, [p.open]);
  return (
    <dialog ref={ref} className="mf-dialog mf-root" lang={lang} dir={dir}
      data-mf-mode={mode} aria-labelledby={hid} onClose={p.onClose}
      onClick={(e) => { if (e.target === ref.current) p.onClose(); }}>
      <div className="mf-dialog-body">
        <div className="mf-dialog-bar">
          <MarketingHeading level={2} id={hid}>{p.title}
          </MarketingHeading>
          <button type="button" className="mf-icon-btn" onClick={p.onClose}>
            <MarketingIcon name="close" /><span className="mf-sr">
              {t.close}</span></button>
        </div>
        {p.open ? p.children : null}
      </div>
    </dialog>
  );
}

export type MarketingModalProps = { triggerLabel: string; title: string;
  children: ReactNode; triggerVariant?: "primary" | "secondary" };

/** A button that opens a dialog. For a dialog you control, use
 *  MarketingDialog. */
export function MarketingModal(p: MarketingModalProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mf-modal-wrap">
      <button type="button" className={`mf-btn mf-btn-${p.triggerVariant
        ?? "primary"}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {p.triggerLabel}</button>
      <MarketingDialog open={open} onClose={() => setOpen(false)}
        title={p.title}>{p.children}</MarketingDialog>
    </div>
  );
}
