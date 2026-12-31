// What the four site blocks (form, booking, blog, shop) are given. A
// block holds no sample words and no sample prices: the site's maker
// passes the client's own data, or the block refuses to render (4tj).
import type { FormSpec } from "@payroll/marketing-site-forms";
import type { Span } from "@payroll/marketing-site-booking";
import type { BlogSite, Post } from "@payroll/marketing-site-blog";
import type { Policy, Product } from "@payroll/marketing-site-shop";

export interface SiteBookingData {
  /** What is booked, in each language, as the client names it. */
  service: { en: string; ar: string };
  /** Where the page posts a chosen slot. */
  action: string;
  /** Free slots, from the client's hours and calendar (freeSlots). */
  slots: Span[];
}

export interface SiteShopData {
  /** The hosted shop page where the order is made. */
  action: string;
  products: Product[];
  policy: Policy;
}

export interface SiteBlogData {
  site: BlogSite;
  posts: Post[];
}

export interface SiteData {
  form?: FormSpec;
  booking?: SiteBookingData;
  blog?: SiteBlogData;
  shop?: SiteShopData;
}
