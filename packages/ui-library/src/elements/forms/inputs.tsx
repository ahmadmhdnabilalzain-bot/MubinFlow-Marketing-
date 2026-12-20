import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent }
  from "react";

type FieldBase = { label: string; name: string; hint?: string;
  error?: string; disabled?: boolean };

/** A text field with a label, a hint and an error that is announced. */
export function ElText(p: FieldBase & { type?: string; placeholder?: string;
  defaultValue?: string; autoComplete?: string; prefix?: string }) {
  const id = useId();
  const note = p.error ? `${id}-e` : p.hint ? `${id}-h` : undefined;
  return (
    <div className="mfe-field">
      <label className="mfe-label" htmlFor={id}>{p.label}</label>
      <div className="mfe-box" data-error={p.error ? "true" : "false"}
        data-disabled={p.disabled ? "true" : "false"}>
        {p.prefix ? <span className="mfe-chip">{p.prefix}</span> : null}
        <input id={id} className="mfe-input" name={p.name}
          type={p.type ?? "text"} disabled={p.disabled}
          {...(["email", "tel", "url"].includes(p.type ?? "") ? { dir: "ltr" }
            : {})}
          {...(p.placeholder ? { placeholder: p.placeholder } : {})}
          {...(p.defaultValue ? { defaultValue: p.defaultValue } : {})}
          {...(p.autoComplete ? { autoComplete: p.autoComplete } : {})}
          aria-invalid={p.error ? true : undefined}
          {...(note ? { "aria-describedby": note } : {})} />
      </div>
      {p.error ? <p id={`${id}-e`} role="alert" className="mfe-err">
        {p.error}</p>
        : p.hint ? <p id={`${id}-h`} className="mfe-hint">{p.hint}</p>
          : null}
    </div>
  );
}

/** A phone field with the UAE prefix kept apart from the number. */
export function ElPhone(p: FieldBase & { prefix?: string;
  placeholder?: string }) {
  return <ElText {...p} type="tel" autoComplete="tel-national"
    prefix={p.prefix ?? "+971"} {...(p.placeholder
      ? { placeholder: p.placeholder } : {})} />;
}

const digits = (s: string) => s.replace(/\D/g, "");

/** A one-time code: one cell per digit, paste fills them all, back
 * space steps back. Digits stay left to right in right to left text. */
export function ElOtp(p: { label: string; name: string; length?: number;
  cellLabel: (i: number, n: number) => string; onComplete?: (v: string) =>
  void }) {
  const n = p.length ?? 6;
  const [v, setV] = useState<string[]>(() => Array(n).fill(""));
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
      <div className="mfe-otp">
        {v.map((d, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }}
            className="mfe-otp-cell" inputMode="numeric" maxLength={1}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            placeholder="·" value={d} name={`${p.name}-${i}`}
            aria-label={p.cellLabel(i + 1, n)}
            onChange={(e) => put(i, e.target.value)}
            onKeyDown={(e) => key(i, e)} onPaste={(e) => paste(i, e)} />
        ))}
      </div>
    </div>
  );
}
