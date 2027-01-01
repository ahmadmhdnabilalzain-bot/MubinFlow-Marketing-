import { getTranslations } from "next-intl/server";
import { Card } from "../ui/card";
import { catalogue } from "../../server/data/common";
import type { AskLabel } from "../../lib/ask-label";

/** What waits for the client: the questions the study has raised,
 * each named in plain words (never a queue id or an agent's note). */
export async function Questions({ rows }: { rows: AskLabel[] }) {
  const t = await getTranslations("signup.checkout.questions");
  const label = (r: AskLabel) => r.kind === "document"
    ? t("document", { name: catalogue(r.artifact).name, n: r.version })
    : t(r.kind);
  return <Card data-testid="questions">
    <h2 dir="auto" className="text-lg font-semibold">{t("title")}</h2>
    {rows.length === 0 ? <p dir="auto" className="mt-2 text-sm">
      {t("none")}</p>
      : <ul className="mt-2 text-sm">{rows.map((r, i) =>
        <li key={i} className="border-t border-line py-1.5">
          <p className="font-medium">{label(r)}</p></li>)}</ul>}
  </Card>;
}
