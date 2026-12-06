import { getTranslations } from "next-intl/server";
import { ShieldAlert } from "lucide-react";

/** A refusal in the person's language, with the service's own reason
 * beside it (its words are data, shown as they came). */
export async function Refusal({ code, message }:
  { code: string; message: string }) {
  const t = await getTranslations("refusal");
  const title = t.has(code as never) ? t(code as never) : t("other");
  return <div role="alert" className={
    "flex gap-3 rounded-2xl border border-bad/20 "
    + "bg-bad-wash p-4 text-bad"
  }>
    <ShieldAlert aria-hidden className="mt-0.5 shrink-0" size={20} />
    <div><p className="font-medium">{title}</p>
      <p dir="auto" className="mt-1 text-sm opacity-90">{message}</p>
      <p className="mt-1 text-xs opacity-70 ltr-island">{code}</p></div>
  </div>;
}
