import { useEffect, useId, useLayoutEffect, useRef, useState,
  type ReactNode } from "react";
import { microNumber } from "../strings";
import { resolveTune, type TuneSchema } from "../tune";
import { BI, msStyle, type MicroProps } from "../shared";

export const INPUT_SCHEMA = [
  { key: "variant", kind: "enum", options: ["outline", "filled"],
    def: "outline", label: BI("micro.style") },
  { key: "maxLength", kind: "number", min: 10, max: 200, step: 10,
    def: 40, label: BI("micro.maximumLength") },
  { key: "showCount", kind: "boolean", def: false,
    label: BI("micro.showCounter") },
] as const satisfies TuneSchema;

export type InputProps = MicroProps & { label: string; hint?: string;
  error?: string; value?: string; defaultValue?: string;
  type?: "text" | "tel" | "email"; ltr?: boolean;
  onChange?: (v: string) => void };

export function Input(p: InputProps): ReactNode {
  const t = resolveTune(INPUT_SCHEMA, p.tune);
  const [own, setOwn] = useState(p.defaultValue ?? "");
  const v = p.value ?? own;
  const id = useId(), hid = `${id}-h`;
  const max = Number(t["maxLength"]);
  const desc = [p.hint && hid, p.error && `${id}-e`].filter(Boolean);
  const cls = p.ltr ? "mu-input mu-ltr" : "mu-input";
  return (
    <div className="mu mu-field" style={msStyle(t)}>
      <label htmlFor={id} className="mu-text">{p.label}</label>
      <input id={id} className={cls} data-variant={String(t["variant"])}
        type={p.type ?? "text"} value={v} maxLength={max}
        aria-invalid={p.error ? true : undefined}
        aria-describedby={desc.join(" ") || undefined}
        dir={p.ltr ? "ltr" : undefined}
        onChange={(e) => { setOwn(e.target.value);
          p.onChange?.(e.target.value); }} />
      {p.hint && <span id={hid} className="mu-sub">{p.hint}</span>}
      {p.error && <span id={`${id}-e`} role="alert" className="mu-error">
        {p.error}</span>}
      {t["showCount"] && <span className="mu-sub" aria-hidden="true">
        {microNumber(p.lang ?? "en", v.length)} / {microNumber(
          p.lang ?? "en", max)}</span>}
    </div>
  );
}

export const SELECTOR_SCHEMA = [
  { key: "layout", kind: "enum", options: ["segmented", "stacked"],
    def: "segmented", label: BI("micro.layout") },
  { key: "ms", kind: "number", min: 0, max: 600, step: 10, def: 160,
    label: BI("micro.speedMs") },
] as const satisfies TuneSchema;

export type SelectorProps = MicroProps & { label: string;
  options: readonly { value: string; label: string }[];
  value?: string; defaultValue?: string;
  onChange?: (v: string) => void };

export function Selector(p: SelectorProps): ReactNode {
  const t = resolveTune(SELECTOR_SCHEMA, p.tune);
  const name = useId();
  const [own, setOwn] = useState(p.defaultValue ?? p.options[0]?.value);
  const v = p.value ?? own;
  return (
    <fieldset className="mu" style={{ ...msStyle(t), border: 0, padding: 0,
      margin: 0, minInlineSize: 0 }}>
      <legend className="mu-legend">{p.label}</legend>
      <div className="mu-group" data-layout={String(t["layout"])}>
        {p.options.map((o) => (
          <label className="mu-opt" key={o.value}
            data-checked={v === o.value ? "" : undefined}>
            <input type="radio" name={name} value={o.value}
              checked={v === o.value}
              onChange={() => { setOwn(o.value); p.onChange?.(o.value); }} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const TOOLTIP_SCHEMA = [
  { key: "place", kind: "enum", options: ["top", "bottom"], def: "top",
    label: BI("micro.placement") },
  { key: "delay", kind: "number", min: 0, max: 1000, step: 50, def: 150,
    label: BI("micro.delayMs") },
  { key: "ms", kind: "number", min: 0, max: 600, step: 10, def: 160,
    label: BI("micro.speedMs") },
] as const satisfies TuneSchema;

export type TooltipProps = MicroProps & { trigger: string; tip: string };

export function Tooltip(p: TooltipProps): ReactNode {
  const t = resolveTune(TOOLTIP_SCHEMA, p.tune);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [wait, setWait] = useState<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(wait), [wait]);
  const show = (now: boolean) => {
    clearTimeout(wait);
    if (now || t["delay"] === 0) setOpen(true);
    else setWait(setTimeout(() => setOpen(true), Number(t["delay"])));
  };
  const hide = () => { clearTimeout(wait); setOpen(false); };
  // Escape dismisses it however it was opened (a mouse gives no focus).
  useEffect(() => {
    if (!open) return;
    const away = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    addEventListener("keydown", away);
    return () => removeEventListener("keydown", away);
  }, [open]);
  const bubble = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const b = bubble.current;
      if (!b) return;
      b.style.setProperty("--mu-dx", "0px");
      const r = b.getBoundingClientRect();
      const room = document.documentElement.clientWidth - 8;
      const dx = r.left < 8 ? 8 - r.left : r.right > room ? room - r.right : 0;
      b.style.setProperty("--mu-dx", `${dx}px`);
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [open, t["place"]]);
  return (
    <span className="mu mu-tip" style={msStyle(t)}
      onMouseEnter={() => show(false)} onMouseLeave={hide}>
      <button type="button" aria-describedby={id} onFocus={() => show(true)}
        onBlur={hide}>
        {p.trigger}</button>
      <span id={id} ref={bubble} role="tooltip" className="mu-bubble"
        data-place={String(t["place"])} data-open={open}>{p.tip}</span>
    </span>
  );
}
