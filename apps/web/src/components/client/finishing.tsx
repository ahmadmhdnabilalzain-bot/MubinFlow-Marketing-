import { getTranslations } from "next-intl/server";

/** The one sentence a client reads while a talk holds a work: never the
 * reason. */
export async function Finishing({ newer }: { newer?: boolean }) {
  const t = await getTranslations("appConcepts");
  return <p role="status" className="app-t-small mx-auto mt-3 max-w-3xl px-4"
    data-testid="finishing">
    {t(newer ? "finishingNew" : "finishing")}</p>;
}
