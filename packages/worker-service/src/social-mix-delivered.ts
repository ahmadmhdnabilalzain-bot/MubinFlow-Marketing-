// The last count of the month (LEDGER 5dj, 4wn): at delivery the made
// pieces are counted by what each holds, against the mix bought.
import { wholeCarousel } from "./social-carousel-whole";
import type { Form, Mix } from "./social-calendar";
import type { SocialPiece } from "./social-order-types";

type Made = Pick<SocialPiece, "kind" | "files" | "film" | "design">;
const FORMS: Form[] = ["static", "carousel", "motion", "cinematic"];

/** What a made piece is, or null when it is no whole form. */
export function madeForm(p: Made): Form | null {
  if (p.kind === "post") return "static";
  if (p.kind === "carousel") {
    return wholeCarousel(p.design) ? "carousel" : null;
  }
  if (!p.film || p.film.error) return null;
  if (p.film.route) return "cinematic";
  return p.film.uses ? "motion" : null;
}

/** Why the made pieces are not the mix bought, or null. */
export function deliveredFault(pieces: Made[], mix: Mix): string | null {
  const made = pieces.map(madeForm);
  const count = (f: Form) => made.filter((x) => x === f).length;
  if (FORMS.every((f) => count(f) === mix[f])) return null;
  const said = (n: (f: Form) => number) => FORMS
    .map((f) => `${n(f)} ${f}`).join(", ");
  return `bought ${said((f) => mix[f])}; made ${said(count)}`;
}

/** The mix bought, less what a manager closed off unmade. */
export const lessNotMade = (mix: Mix,
  gone: { form: Form; part?: string | undefined }[] = []): Mix =>
  gone.filter((g) => !g.part)
    .reduce((m, g) => ({ ...m, [g.form]: m[g.form] - 1 }), mix);
