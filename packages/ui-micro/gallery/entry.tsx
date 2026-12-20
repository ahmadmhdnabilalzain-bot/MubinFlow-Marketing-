// The gallery page: every control with its live tuning panel. URL
// options: lang=en|ar, mode=light|dark, only=<spec id>.
import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { MICRO_SPECS, microDir, tuneDefaults, type MicroLang, type MicroSpec,
  type Tune, type TuneField } from "../src";

const q = new URLSearchParams(location.search);
const lang: MicroLang = q.get("lang") === "ar" ? "ar" : "en";
const mode = q.get("mode") === "dark" ? "dark" : "light";
const only = q.get("only");
document.documentElement.lang = lang;
document.documentElement.dir = microDir(lang);
document.documentElement.dataset["mode"] = mode;

function Field(p: { f: TuneField; v: Tune[string];
  set: (v: Tune[string]) => void }): ReactNode {
  const { f } = p, name = f.label[lang];
  const on = (e: { target: HTMLInputElement | HTMLSelectElement }) => {
    const t = e.target as HTMLInputElement;
    p.set(f.kind === "boolean" ? t.checked
      : f.kind === "number" ? t.valueAsNumber : t.value);
  };
  return (
    <label className="g-field" data-tune={f.key}>
      <span>{name}</span>
      {f.kind === "enum" ? <select value={String(p.v)} onChange={on}>
        {f.options.map((o) => <option key={o}>{o}</option>)}</select>
      : <input type={f.kind === "boolean" ? "checkbox" : "number"}
          checked={f.kind === "boolean" ? p.v === true : undefined}
          value={f.kind === "number" ? Number(p.v) : undefined}
          min={f.kind === "number" ? f.min : undefined}
          max={f.kind === "number" ? f.max : undefined}
          step={f.kind === "number" ? f.step : undefined} onChange={on} />}
    </label>
  );
}

function Section(p: { spec: MicroSpec }): ReactNode {
  const [tune, setTune] = useState<Tune>(tuneDefaults(p.spec.schema));
  return (
    <section className="g-spec" data-spec={p.spec.id}>
      <h2>{p.spec.title[lang]}</h2>
      <div className="g-sample" data-sample>
        <p.spec.Sample lang={lang} tune={tune} />
      </div>
      <div className="g-panel" data-panel>
        {p.spec.schema.map((f) => <Field key={f.key} f={f} v={tune[f.key]!}
          set={(v) => setTune({ ...tune, [f.key]: v })} />)}
      </div>
    </section>
  );
}

const list = MICRO_SPECS.filter((s) => !only || s.id === only);
createRoot(document.getElementById("root")!).render(
  <main>{list.map((s) => <Section key={s.id} spec={s} />)}</main>);
