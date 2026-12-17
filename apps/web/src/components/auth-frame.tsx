import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { LangSwitch } from "./lang-switch";

/** The frame of the doors (sign-in, sign-up): from desktop width a
 * brand panel on one side and the form on the other; on a phone the
 * form first, with the brand as a slim strip. */
export async function AuthFrame({ brand, title, lead, children, narrow }:
  { brand: string; title: string; lead?: string;
    children: React.ReactNode; narrow?: boolean }) {
  const t = await getTranslations("shell");
  const mark = <span aria-hidden className={
    "grid size-9 place-items-center rounded-xl bg-accent font-bold "
    + "text-accent-ink shadow-sm lg:bg-deep-ink/15 lg:backdrop-blur"
  }>M</span>;
  return <div className="min-h-dvh lg:grid lg:grid-cols-[5fr_6fr]">
    <aside className={
      "brand-panel hidden flex-col justify-between p-12 text-deep-ink lg:flex"
    }>
      <div className="flex items-center gap-3 text-lg font-semibold">
        {mark}{brand}</div>
      <div>
        <p className="max-w-md text-4xl font-semibold leading-tight "
          >{t("brandLine")}</p>
        <ul className="mt-8 grid max-w-md gap-3 text-deep-ink/90">
          {(["point1", "point2", "point3"] as const).map((k) =>
            <li key={k} className="flex items-start gap-3">
              <span aria-hidden className={
                "mt-0.5 grid size-6 shrink-0 place-items-center "
                + "rounded-full bg-deep-ink/15"
              }><Check size={14} /></span>{t(k)}</li>)}
        </ul>
      </div>
      <span aria-hidden />
    </aside>
    <div className="relative flex flex-col">
    <main className="flex flex-1 flex-col px-4 py-6 lg:px-12">
      <div className={"mx-auto flex w-full max-w-md items-center gap-2 "
        + "font-semibold lg:hidden"}>{mark}{brand}</div>
      <div className={`mx-auto flex w-full flex-1 flex-col justify-center `
        + `gap-6 py-8 ${narrow ? "max-w-md" : "max-w-xl"}`}>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          {lead ? <p className="mt-2 text-ink-2">{lead}</p> : null}
        </div>
        {children}
      </div>
    </main>
    {/* After the page in reading order; drawn at the top corner. */}
    <div className="absolute end-4 top-5 lg:end-12"><LangSwitch /></div>
    </div>
  </div>;
}
