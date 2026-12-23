import { useId, useState, type CSSProperties } from "react";
import { useMarketing } from "../../context";
import { formatNumber } from "./format";

/** An on and off switch: a real button with role switch. */
export function ElSwitch(p: { label: string; defaultOn?: boolean;
  disabled?: boolean; onChange?: (on: boolean) => void }) {
  const [on, setOn] = useState(p.defaultOn ?? false);
  const id = useId();
  return (
    <div className="mfe-row">
      <span className="mfe-switch-hit">
        <button type="button" role="switch" aria-checked={on} id={id}
          aria-labelledby={`${id}-l`} className="mfe-switch"
          disabled={p.disabled ?? false}
          onClick={() => { setOn(!on); p.onChange?.(!on); }} />
      </span>
      <label id={`${id}-l`} htmlFor={id}>{p.label}</label>
    </div>
  );
}

/** A checkbox that can also be partly on (indeterminate). */
export function ElCheck(p: { label: string; name: string;
  defaultChecked?: boolean; mixed?: boolean }) {
  return (
    <label className="mfe-row">
      <span className="mfe-check">
        <input type="checkbox" name={p.name}
          {...(p.defaultChecked ? { defaultChecked: true } : {})}
          ref={(el) => { if (el) el.indeterminate = p.mixed ?? false; }} />
      </span>
      <span>{p.label}</span>
    </label>
  );
}

/** A choice of one among a few; a thumb slides to the chosen segment
 * (in right to left it slides the other way, by logical offsets). */
export function ElSegmented(p: { label: string; name: string;
  options: { value: string; label: string }[]; defaultValue: string }) {
  const [v, setV] = useState(p.defaultValue);
  const i = Math.max(0, p.options.findIndex((o) => o.value === v));
  return (
    <div className="mfe-seg" role="radiogroup" aria-label={p.label}
      style={{ "--i": i, "--n": p.options.length } as CSSProperties}>
      {p.options.map((o) => (
        <label key={o.value}>
          <input type="radio" name={p.name} value={o.value}
            checked={o.value === v} onChange={() => setV(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

/** A range with its value read out, filled to the thumb. */
export function ElRange(p: { label: string; name: string; min: number;
  max: number; defaultValue: number; step?: number; unit?: string }) {
  const [v, setV] = useState(p.defaultValue);
  const id = useId();
  const { lang } = useMarketing();
  const pct = ((v - p.min) / (p.max - p.min)) * 100;
  return (
    <div className="mfe-range">
      <span className="mfe-range-top"><span className="mfe-label" id={id}>
        {p.label}</span><output>{formatNumber(v, lang)}
        {p.unit ? ` ${p.unit}` : ""}</output>
      </span>
      <input type="range" name={p.name} min={p.min} max={p.max}
        aria-labelledby={id}
        step={p.step ?? 1} value={v}
        style={{ "--mfe-p": `${pct}%` } as CSSProperties}
        onChange={(e) => setV(Number(e.target.value))} />
    </div>
  );
}

/** A number with minus and plus buttons; it never leaves its range. */
export function ElStepper(p: { label: string; min: number; max: number;
  defaultValue: number; down: string; up: string }) {
  const [v, setV] = useState(p.defaultValue);
  const { lang } = useMarketing();
  const go = (d: number) => setV(Math.min(p.max, Math.max(p.min, v + d)));
  return (
    <div role="group" aria-label={p.label} className="mfe-step">
      <button type="button" aria-label={p.down} disabled={v <= p.min}
        onClick={() => go(-1)}>−</button>
      <output aria-live="polite"><span key={v}>{formatNumber(v, lang)}</span>
      </output>
      <button type="button" aria-label={p.up} disabled={v >= p.max}
        onClick={() => go(1)}>+</button>
    </div>
  );
}
