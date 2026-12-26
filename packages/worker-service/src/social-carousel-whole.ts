// The one rule for a whole carousel: a cover and at least one slide, as
// the drawing recorded it. The files cannot say: a bare cover in two
// languages is two files too.
import type { PieceDesign } from "./social-order-types";

export const wholeCarousel = (design: PieceDesign | undefined): boolean =>
  (design?.slides ?? design?.frames ?? 0) > 1;
