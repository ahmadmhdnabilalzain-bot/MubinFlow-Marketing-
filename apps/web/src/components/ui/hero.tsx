import ribbon from "../../app/art/ribbon.jpg";
import glass from "../../app/art/glass.jpg";
import ledger from "../../app/art/ledger.jpg";
import columns from "../../app/art/columns.jpg";
import orbit from "../../app/art/orbit.jpg";
import horizon from "../../app/art/horizon.jpg";
import steps from "../../app/art/steps.jpg";
import lantern from "../../app/art/lantern.jpg";

/** Our own pictures, made in the palette (tools/app-art.mjs --ui): one
 * hero visual per screen, each tied to what the screen is about. */
const ART = { ribbon, glass, ledger, columns, orbit, horizon, steps,
  lantern } as const;
/** A picture of ours as the ground of a dark panel, lit from the end. */
export function PanelArt({ art }: { art: HeroArt }) {
  return <>{/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={ART[art].src} alt="" aria-hidden loading="eager"
      className={"pointer-events-none absolute inset-0 size-full "
        + "object-cover opacity-80 rtl:-scale-x-100"} />
    <span aria-hidden className={"absolute inset-0 bg-gradient-to-t "
      + "from-deep via-deep/55 to-deep/10"} /></>;
}

export type HeroArt = keyof typeof ART;

/** The head of a screen: a dark panel with the title at display size,
 * one picture of ours bleeding in from the end side, a ledge of Mark
 * light at its foot, and a slot for the screen's key figure. */
export function ScreenHero({ art, eyebrow, title, lead, children }: {
  art: HeroArt; eyebrow?: React.ReactNode; title: string; lead?: string;
  children?: React.ReactNode }) {
  return <header className={"surface-deep mb-6 grid items-end gap-6 px-6 "
    + "pb-8 pt-10 sm:mb-8 sm:px-12 sm:pb-12 sm:pt-16 md:grid-cols-[1.2fr_1fr]"}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={ART[art].src} alt="" aria-hidden loading="eager"
      className={"pointer-events-none absolute inset-y-0 end-0 h-full "
        + "w-full object-cover opacity-70 md:w-3/5 rtl:-scale-x-100"} />
    <span aria-hidden className={"absolute inset-0 bg-gradient-to-r "
      + "from-deep from-35% via-deep/70 to-transparent rtl:bg-gradient-to-l"}
    />
    <div className="relative">
      {eyebrow ? <p className={"mb-3 flex items-center gap-1.5 text-sm "
        + "font-medium text-deep-glow"}>{eyebrow}</p> : null}
      <h1 className="display text-[3.25rem] sm:text-7xl">{title}</h1>
      {lead ? <p className="mt-4 max-w-md text-deep-mute sm:text-lg">
        {lead}</p> : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
    <span aria-hidden className="ledge" />
  </header>;
}
