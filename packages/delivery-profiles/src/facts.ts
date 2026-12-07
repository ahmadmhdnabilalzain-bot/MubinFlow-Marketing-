// Short ways to say where a figure comes from.
import type { Fact } from "./types";

/** Read on the platform's own page. */
export const pub = (src: string): Fact =>
  ({ status: "published", src });

/** The platform says nothing; the product uses this and says why. */
export const np = (basis: string, on = "2026-12-06"): Fact =>
  ({ status: "not-published", basis, on });

/** A page that is not the platform's own. */
export const tp = (src: string, basis: string): Fact =>
  ({ status: "third-party", src, basis });

/** The product's own choice. */
export const own = (basis: string, on = "2026-12-06"): Fact =>
  ({ status: "product", basis, on });
