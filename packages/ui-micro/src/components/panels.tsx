import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { microWords } from "../strings";
import { resolveTune, type TuneSchema } from "../tune";
import { BI, Chevron, msStyle, type MicroProps } from "../shared";

export const ACCORDION_SCHEMA = [
  { key: "multiple", kind: "boolean", def: false,
    label: BI("micro.allowSeveralOpen") },
  { key: "openFirst", kind: "boolean", def: true,
    label: BI("micro.firstItemOpen") },
  { key: "ms", kind: "number", min: 0, max: 600, step: 10, def: 160,
    label: BI("micro.speedMs") },
] as const satisfies TuneSchema;

export type AccordionItem = { title: string; body: string };
export type AccordionProps = MicroProps & {
  items: readonly AccordionItem[] };

export function Accordion(p: AccordionProps): ReactNode {
  const t = resolveTune(ACCORDION_SCHEMA, p.tune);
  const id = useId();
  const [open, setOpen] = useState<number[]>(t["openFirst"] ? [0] : []);
  const toggle = (i: number) => setOpen((o) => o.includes(i)
    ? o.filter((x) => x !== i)
    : t["multiple"] ? [...o, i] : [i]);
  return (
    <div className="mu mu-acc" style={msStyle(t)}>
      {p.items.map((it, i) => {
        const on = open.includes(i);
        return (
          <div className="mu-acc-item" key={it.title}>
            <h3><button type="button" className="mu-acc-head"
              id={`${id}-h${i}`} aria-expanded={on}
              aria-controls={`${id}-p${i}`} onClick={() => toggle(i)}>
              <span>{it.title}</span><Chevron dir="down" /></button></h3>
            <div className="mu-acc-panel" id={`${id}-p${i}`} role="region"
              aria-labelledby={`${id}-h${i}`} hidden={!on}>{it.body}</div>
          </div>
        );
      })}
    </div>
  );
}

export const MODAL_SCHEMA = [
  { key: "size", kind: "enum", options: ["sm", "md", "lg"], def: "md",
    label: BI("micro.width") },
  { key: "ms", kind: "number", min: 0, max: 600, step: 10, def: 160,
    label: BI("micro.speedMs") },
  { key: "backdropClose", kind: "boolean", def: true,
    label: BI("micro.closeOnBackdropClick") },
] as const satisfies TuneSchema;

export type ModalProps = MicroProps & { title: string; open: boolean;
  onClose: () => void; children?: ReactNode; confirm?: string;
  onConfirm?: () => void };

export function Modal(p: ModalProps): ReactNode {
  const t = resolveTune(MODAL_SCHEMA, p.tune);
  const w = microWords(p.lang ?? "en");
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    // a browser without <dialog> methods still shows and hides it
    if (p.open && !d.open) {
      if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    }
    if (!p.open && d.open) {
      if (d.close) d.close(); else d.removeAttribute("open");
    }
  }, [p.open]);
  return (
    <dialog ref={ref} className="mu mu-modal" aria-labelledby={id}
      data-size={String(t["size"])} style={msStyle(t)} onClose={p.onClose}
      onClick={(e) => t["backdropClose"] && e.target === ref.current
        && p.onClose()}>
      <div className="mu-modal-in">
        <div className="mu-modal-head">
          <h2 id={id}>{p.title}</h2>
          <button type="button" className="mu-icon" aria-label={w.close}
            onClick={p.onClose}>
            <svg className="mu-chev" viewBox="0 0 24 24" fill="none"
              aria-hidden="true" stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="mu-sub">{p.children}</div>
        <div className="mu-modal-foot">
          <button type="button" className="mu-btn" onClick={p.onClose}>
            {w.cancel}</button>
          <button type="button" className="mu-btn" data-primary
            onClick={() => { p.onConfirm?.(); p.onClose(); }}>
            {p.confirm ?? w.confirm}</button>
        </div>
      </div>
    </dialog>
  );
}
