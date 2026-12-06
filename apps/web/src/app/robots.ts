import type { MetadataRoute } from "next";

/** Nothing is indexed: every page needs a signed-in person. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
