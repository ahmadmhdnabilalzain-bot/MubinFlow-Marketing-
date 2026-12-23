"use client";
import * as React from "react";
import { X } from "lucide-react";

/** A modal on the browser's own <dialog>: focus is held inside, Esc
 * closes, the page behind is inert. A bottom sheet on a phone, a
 * centred panel from 768 px. */
export function Dialog({ open, onClose, title, description, closeLabel,
  children, footer }: { open: boolean; onClose: () => void;
  title: string; description?: string; closeLabel: string;
  children?: React.ReactNode; footer?: React.ReactNode }) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const id = React.useId();
  return <dialog ref={ref} aria-labelledby={`${id}-t`}
    aria-describedby={description ? `${id}-d` : undefined}
    onClose={onClose} onClick={(e) => {
      if (e.target === ref.current) onClose(); }}
    className={
      "app-sheet m-0 mt-auto w-full max-w-none rounded-t-app-sheet "
      + "border-0 bg-app-surface p-0 text-app-ink shadow-app-float "
      + "backdrop:bg-(--app-scrim) md:m-auto md:max-w-md "
      + "md:rounded-app-sheet"}>
    <div className="flex items-start justify-between gap-3 p-5 pb-2">
      <div className="min-w-0">
        <h2 id={`${id}-t`} className="app-t-h2">{title}</h2>
        {description ? <p id={`${id}-d`} className="app-t-small mt-1">
          {description}</p> : null}
      </div>
      <button type="button" aria-label={closeLabel} onClick={onClose}
        className={"app-focus -m-1 grid size-11 shrink-0 place-items-center "
          + "rounded-app-control text-app-text-2 hover:bg-app-sunken"}>
        <X size={18} aria-hidden /></button>
    </div>
    {children ? <div className="px-5 py-3">{children}</div> : null}
    {footer ? <div className={
      "flex flex-col-reverse gap-2 p-5 pt-3 md:flex-row md:justify-end"}>
      {footer}</div> : null}
  </dialog>;
}
