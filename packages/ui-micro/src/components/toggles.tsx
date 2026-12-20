import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { microWords } from "../strings";
import { resolveTune, type TuneSchema } from "../tune";
import { BI, msStyle, type MicroProps } from "../shared";

export const SWITCH_SCHEMA = [
  { key: "size", kind: "enum", options: ["md", "lg"], def: "md",
    label: BI("Size", "الحجم") },
  { key: "ms", kind: "number", min: 0, max: 600, step: 10, def: 160,
    label: BI("Speed (ms)", "السرعة (مللي ثانية)") },
  { key: "showState", kind: "boolean", def: true,
    label: BI("Show On / Off", "إظهار مفعّل / متوقف") },
] as const satisfies TuneSchema;

export type SwitchProps = MicroProps & { label: string;
  checked?: boolean; defaultChecked?: boolean; disabled?: boolean;
  onChange?: (v: boolean) => void };

export function Switch(p: SwitchProps): ReactNode {
  const t = resolveTune(SWITCH_SCHEMA, p.tune);
  const w = microWords(p.lang ?? "en");
  const id = useId();
  const [own, setOwn] = useState(p.defaultChecked ?? false);
  const on = p.checked ?? own;
  const flip = () => { setOwn(!on); p.onChange?.(!on); };
  return (
    <button type="button" role="switch" className="mu mu-switch"
      aria-checked={on} aria-labelledby={id} disabled={p.disabled}
      data-size={String(t["size"])} style={msStyle(t)} onClick={flip}>
      <span className="mu-track"><span className="mu-thumb" /></span>
      <span id={id} className="mu-text">{p.label}</span>
      {t["showState"] && <span className="mu-sub" aria-hidden="true">
        {on ? w.on : w.off}</span>}
    </button>
  );
}

export const CHECKBOX_SCHEMA = [
  { key: "radius", kind: "number", min: 0, max: 12, step: 1, def: 6,
    label: BI("Corner radius", "استدارة الزوايا") },
  { key: "ms", kind: "number", min: 0, max: 600, step: 10, def: 160,
    label: BI("Speed (ms)", "السرعة (مللي ثانية)") },
  { key: "indeterminate", kind: "boolean", def: false,
    label: BI("Mixed state", "حالة مختلطة") },
] as const satisfies TuneSchema;

export type CheckboxProps = MicroProps & { label: string;
  checked?: boolean; defaultChecked?: boolean; disabled?: boolean;
  onChange?: (v: boolean) => void };

export function Checkbox(p: CheckboxProps): ReactNode {
  const t = resolveTune(CHECKBOX_SCHEMA, p.tune);
  const ref = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useState(p.defaultChecked ?? false);
  const mixed = t["indeterminate"] === true;
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);
  const style = { ...msStyle(t), "--mu-radius": `${t["radius"]}px` };
  return (
    <label className="mu mu-check" style={style}>
      <input ref={ref} type="checkbox" checked={p.checked ?? own}
        disabled={p.disabled}
        onChange={(e) => { setOwn(e.target.checked);
          p.onChange?.(e.target.checked); }} />
      <span className="mu-box" aria-hidden="true">
        <svg className="tick" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"
          strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg className="dash" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
          <path d="M6 12h12" /></svg>
      </span>
      <span className="mu-text">{p.label}</span>
    </label>
  );
}
