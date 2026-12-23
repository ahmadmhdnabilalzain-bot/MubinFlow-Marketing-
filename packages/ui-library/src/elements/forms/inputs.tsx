import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent }
  from "react";
import { digits, localNumber } from "./digits";
import { ElRing } from "./loaders";

type FieldBase = { label: string; name: string; hint?: string;
  error?: string; disabled?: boolean };
type Status = "ok" | "loading";

/** A text field with a label, a hint, an announced error, and the
 * states a form needs: ok, loading, disabled. `format` shapes the value
 * as it is typed (a phone number, for one). */
export function ElText(p: FieldBase & { type?: string; placeholder?: string;
  defaultValue?: string; autoComplete?: string; prefix?: string;
  status?: Status; okMessage?: string; busyLabel?: string;
  format?: (v: string) => string }) {
  const id = useId();
  const [v, setV] = useState(() => p.format
    ? p.format(p.defaultValue ?? "") : p.defaultValue ?? "");
  const state = p.error ? "error" : p.status === "ok" ? "ok" : "rest";
  const note = p.error ? `${id}-e` : p.hint ? `${id}-h` : undefined;
  const ltr = ["email", "tel", "url"].includes(p.type ?? "");
  return (
    <div className="mfe-field">
      <label className="mfe-label" htmlFor={id}>{p.label}</label>
      <div className="mfe-box" data-state={state}
        data-disabled={p.disabled ? "true" : "false"}>
        {p.prefix ? <span className="mfe-chip" dir="ltr">{p.prefix}</span>
          : null}
        <input id={id} className="mfe-input" name={p.name} value={v}
          type={p.type ?? "text"} disabled={p.disabled}
          {...(ltr ? { dir: "ltr" } : {})}
          {...(p.placeholder ? { placeholder: p.placeholder } : {})}
          {...(p.autoComplete ? { autoComplete: p.autoComplete } : {})}
          onChange={(e) => setV(p.format ? p.format(e.target.value)
            : e.target.value)}
          aria-invalid={p.error ? true : undefined}
          {...(note ? { "aria-describedby": note } : {})} />
        {p.status === "loading" ? <span className="mfe-state">
          <ElRing label={p.busyLabel ?? "…"} size="sm" /></span> : null}
        {state === "ok" ? <span className="mfe-state"><i className="mfe-tick"
          aria-hidden="true" /></span> : null}
      </div>
      {p.error ? <p id={`${id}-e`} role="alert" className="mfe-err">
        {p.error}</p>
        : state === "ok" && p.okMessage ? <p className="mfe-okmsg"
          role="status">{p.okMessage}</p>
          : p.hint ? <p id={`${id}-h`} className="mfe-hint">{p.hint}</p>
            : null}
    </div>
  );
}

const spaced = (v: string) => {
  const d = localNumber(v);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5)].filter(Boolean)
    .join(" ");
};

/** A phone field with the UAE prefix kept apart from the number. */
export function ElPhone(p: FieldBase & { prefix?: string;
  placeholder?: string; defaultValue?: string; status?: Status;
  okMessage?: string }) {
  return <ElText {...p} type="tel" autoComplete="tel-national"
    format={spaced} prefix={p.prefix ?? "+971"} {...(p.placeholder
      ? { placeholder: p.placeholder } : {})} />;
}

/** A one-time code: one cell per digit, paste fills them all, back
 * space steps back. Digits stay left to right in right to left text. */
export function ElOtp(p: { label: string; name: string; length?: number;
  defaultValue?: string; state?: "error" | "ok";
  cellLabel: (i: number, n: number) => string;
  onComplete?: (v: string) => void }) {
  const n = p.length ?? 6;
  const [v, setV] = useState<string[]>(() => Array.from({ length: n },
    (_, k) => digits(p.defaultValue ?? "")[k] ?? ""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const put = (i: number, s: string) => {
    const next = [...v];
    digits(s).slice(0, n - i).split("").forEach((d, k) => {
      next[i + k] = d;
    });
    setV(next);
    const at = Math.min(n - 1, i + Math.max(1, digits(s).length));
    refs.current[at]?.focus();
    if (next.every(Boolean)) p.onComplete?.(next.join(""));
  };
  const key = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !v[i] && i > 0) refs.current[i - 1]?.focus();
  };
  const paste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    put(i, e.clipboardData.getData("text"));
  };
  return (
    <div className="mfe-field" role="group" aria-label={p.label}>
      <span className="mfe-label" aria-hidden="true">{p.label}</span>
      <div className="mfe-otp" dir="ltr"
        {...(p.state ? { "data-state": p.state } : {})}>
        {v.map((d, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }}
            className="mfe-otp-cell" inputMode="numeric" maxLength={1}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            placeholder="·" value={d} name={`${p.name}-${i}`}
            aria-label={p.cellLabel(i + 1, n)}
            {...(p.state === "error" ? { "aria-invalid": true } : {})}
            onChange={(e) => put(i, e.target.value)}
            onKeyDown={(e) => key(i, e)} onPaste={(e) => paste(i, e)} />
        ))}
      </div>
    </div>
  );
}
