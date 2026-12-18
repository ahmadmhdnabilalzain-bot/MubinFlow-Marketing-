import { createElement, useId, type ReactNode } from "react";
import { MarketingIcon } from "./icons";
import { useMarketing } from "./context";
import type { HeadingLevel, IconName, MarketingAction } from "./types";

/** A heading of the level the page needs. */
export function MarketingHeading(p: { level?: HeadingLevel; id?: string;
  className?: string; children: ReactNode }) {
  return createElement(`h${p.level ?? 2}`, {
    id: p.id, className: `mf-h ${p.className ?? ""}`.trim(),
  }, p.children);
}

/** A link that looks like a button. 44px high at least. */
export function MarketingButton(p: MarketingAction & { arrow?: boolean }) {
  const { dir } = useMarketing();
  return (
    <a className={`mf-btn mf-btn-${p.variant ?? "primary"}`}
      href={p.href}>
      <span>{p.label}</span>
      {p.arrow ? <MarketingIcon name="arrow" flip={dir === "rtl"} />
        : null}
    </a>
  );
}

/** Rows of buttons. */
export function MarketingActions(p: { items: MarketingAction[];
  arrow?: boolean }) {
  return (
    <div className="mf-actions">
      {p.items.map((a) => (
        <MarketingButton key={a.href + a.label} {...a}
          {...(p.arrow ? { arrow: true } : {})} />
      ))}
    </div>
  );
}

/** A labelled region of the page. */
export function MarketingSection(p: { id?: string; level?: HeadingLevel;
  title: string; eyebrow?: string; lede?: string; className?: string;
  children: ReactNode }) {
  const uid = useId();
  const hid = `${p.id ?? uid}-title`;
  return (
    <section className={`mf-section ${p.className ?? ""}`.trim()}
      aria-labelledby={hid}>
      <header className="mf-section-head">
        {p.eyebrow ? <p className="mf-eyebrow">{p.eyebrow}</p> : null}
        <MarketingHeading level={p.level ?? 2} id={hid}>
          {p.title}</MarketingHeading>
        {p.lede ? <p className="mf-lede">{p.lede}</p> : null}
      </header>
      {p.children}
    </section>
  );
}

export type MarketingFieldProps = {
  label: string; name: string; type?: string; required?: boolean;
  hint?: string; error?: string; textarea?: boolean; rows?: number;
  autoComplete?: string; options?: string[]; defaultValue?: string;
  icon?: IconName;
};

const LTR_TYPES = new Set(["email", "tel", "url", "number"]);

/** A visible label, the control, a hint and an error, tied together. */
export function MarketingField(p: MarketingFieldProps) {
  const id = useId();
  const { t } = useMarketing();
  const note = p.error ? `${id}-e` : p.hint ? `${id}-h` : undefined;
  const common = {
    id, name: p.name, required: p.required, className: "mf-input",
    "aria-describedby": note, "aria-invalid": p.error ? true : undefined,
    ...(p.autoComplete ? { autoComplete: p.autoComplete } : {}),
    ...(p.defaultValue ? { defaultValue: p.defaultValue } : {}),
  };
  const dir = LTR_TYPES.has(p.type ?? "") ? "ltr" : undefined;
  return (
    <div className="mf-field">
      <label htmlFor={id}>{p.label}
        {p.required ? <span className="mf-req"> <span aria-hidden="true">*
          </span><span className="mf-sr">({t.required})</span></span> : null}
      </label>
      <div className={p.icon && !p.textarea && !p.options
        ? "mf-input-wrap" : "mf-control"}>
        {p.icon && !p.textarea && !p.options ? <MarketingIcon
          name={p.icon} size={18} /> : null}
        {p.textarea ? <textarea {...common} rows={p.rows ?? 4} />
          : p.options ? (
            <select {...common}>{p.options.map((o) => <option key={o}>
              {o}</option>)}</select>)
          : <input {...common} type={p.type ?? "text"} dir={dir} />}
      </div>
      {note ? <p id={note} className={p.error ? "mf-error" : "mf-hint"}>
        {p.error ?? p.hint}</p> : null}
    </div>
  );
}
