import { useId, useState, type ReactNode } from "react";
import { microNumber, microWords } from "../strings";
import { resolveTune, type TuneSchema } from "../tune";
import { BI, msStyle, type MicroProps } from "../shared";

export const RANGE_SCHEMA = [
  { key: "min", kind: "number", min: 0, max: 50, step: 5, def: 0,
    label: BI("micro.minimum") },
  { key: "max", kind: "number", min: 60, max: 1000, step: 10, def: 100,
    label: BI("micro.maximum") },
  { key: "step", kind: "number", min: 1, max: 20, step: 1, def: 5,
    label: BI("micro.step") },
  { key: "thumb", kind: "number", min: 24, max: 36, step: 2, def: 28,
    label: BI("micro.handleSize") },
  { key: "showValue", kind: "boolean", def: true,
    label: BI("micro.showValue") },
] as const satisfies TuneSchema;

export type RangeProps = MicroProps & { label: string; value?: number;
  defaultValue?: number; onChange?: (v: number) => void };

export function Range(p: RangeProps): ReactNode {
  const t = resolveTune(RANGE_SCHEMA, p.tune);
  const min = Number(t["min"]), max = Number(t["max"]);
  const id = useId();
  const [own, setOwn] = useState(p.defaultValue ?? min);
  const v = Math.min(max, Math.max(min, p.value ?? own));
  const pct = `${((v - min) / (max - min)) * 100}%`;
  const style = { ...msStyle(t), "--mu-p": pct,
    "--mu-thumb": `${t["thumb"]}px` };
  return (
    <div className="mu mu-range" style={style}>
      <div className="mu-head">
        <label htmlFor={id} className="mu-text">{p.label}</label>
        {t["showValue"] && <output htmlFor={id} className="mu-sub">
          {microNumber(p.lang ?? "en", v)}</output>}
      </div>
      <input id={id} type="range" min={min} max={max} value={v}
        step={Number(t["step"])}
        onChange={(e) => { setOwn(e.target.valueAsNumber);
          p.onChange?.(e.target.valueAsNumber); }} />
    </div>
  );
}

export const STEPPER_SCHEMA = [
  { key: "min", kind: "number", min: 0, max: 5, step: 1, def: 0,
    label: BI("micro.minimum") },
  { key: "max", kind: "number", min: 6, max: 99, step: 1, def: 10,
    label: BI("micro.maximum") },
  { key: "step", kind: "number", min: 1, max: 10, step: 1, def: 1,
    label: BI("micro.step") },
] as const satisfies TuneSchema;

export type StepperProps = MicroProps & { label: string; value?: number;
  defaultValue?: number; onChange?: (v: number) => void };

/** Arabic-Indic and Persian digits typed on an Arabic keyboard. */
const latin = (s: string) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (d) => String(d.charCodeAt(0) & 15));

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

export function Stepper(p: StepperProps): ReactNode {
  const t = resolveTune(STEPPER_SCHEMA, p.tune);
  const lang = p.lang ?? "en";
  const w = microWords(lang);
  const [min, max, step] = [Number(t["min"]), Number(t["max"]),
    Number(t["step"])];
  const id = useId();
  const [own, setOwn] = useState(p.defaultValue ?? min);
  const v = clamp(p.value ?? own, min, max);
  const set = (n: number) => { const c = clamp(n, min, max);
    setOwn(c); p.onChange?.(c); };
  const key = (e: React.KeyboardEvent) => {
    const d: Record<string, number> = { ArrowUp: step, ArrowDown: -step };
    if (e.key === "Home") set(min);
    else if (e.key === "End") set(max);
    else if (d[e.key] !== undefined) set(v + d[e.key]!);
    else return;
    e.preventDefault();
  };
  return (
    <div className="mu" role="group" aria-labelledby={id}
      style={msStyle(t)}>
      <div id={id} className="mu-text">{p.label}</div>
      <div className="mu-stepper">
        <button type="button" aria-label={`${w.decrease}: ${p.label}`}
          disabled={v <= min} onClick={() => set(v - step)}>−</button>
        <input role="spinbutton" inputMode="numeric" aria-labelledby={id}
          aria-valuemin={min} aria-valuemax={max} aria-valuenow={v}
          value={microNumber(lang, v)} onKeyDown={key}
          onChange={(e) => { const n = Number(latin(e.target.value));
            if (Number.isFinite(n)) set(n); }} />
        <button type="button" aria-label={`${w.increase}: ${p.label}`}
          disabled={v >= max} onClick={() => set(v + step)}>+</button>
      </div>
    </div>
  );
}
