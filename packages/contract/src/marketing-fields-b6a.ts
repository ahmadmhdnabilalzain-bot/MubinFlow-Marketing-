// Field kinds shared by the artifacts of unit b6a (paid media, email).
import { z } from "zod";
import { text } from "./primitives";

/** A stated "Not applicable: <why>" in place of a value. */
export const MarketingNotApplicable =
  z.strictObject({ notApplicable: text(1, 300) });

