// The full study, an appendix the client may open: each discipline's
// signed findings with their evidence, as the host holds them.
import { getTranslations } from "next-intl/server";
import type { MarketingAppendix } from "@payroll/engine/marketing";

export async function Appendix({ a }: { a: MarketingAppendix }) {
  const t = await getTranslations("me.appendix");
  return <details className="mt-4" data-testid="appendix">
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
      {t("open")}</summary>
    <p className="text-xs text-ink-2">{t("lead")}</p>
    {a.parts.map((p) => <section key={p.discipline} className="mt-4">
      <h4 className="text-sm font-semibold">{t(`discipline.${
        p.discipline}` as never)}</h4>
      <p className="text-xs text-ink-2">{t("signed", { by: p.signedBy,
        at: p.date, n: p.version })}</p>
      <ul className="mt-2 grid gap-2 text-sm">
        {p.findings.map((f) => <li key={f.id} dir="auto">{f.finding}{" "}
          <span className="text-ink-2">{f.evidence}</span></li>)}
      </ul>
      {p.notAssessed.length > 0 ? <p className="mt-2 text-xs text-ink-2"
        dir="auto">{t("notAssessed")} {p.notAssessed.map((n) => n.what)
          .join(" · ")}</p> : null}
    </section>)}
    {a.missing.length > 0 ? <p className="mt-3 text-xs text-ink-2">
      {t("missing", { n: a.missing.length })}</p> : null}
  </details>;
}
