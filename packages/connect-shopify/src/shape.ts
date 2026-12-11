// The answers, cut down to what a site needs, in plain objects. What
// Shopify says is data: text is bounded, nothing is executed.
import { tidy, type Json } from "./call";

export type Money = { amount: string; currency: string };
const money = (m: Json | null | undefined): Money | null => m
  ? { amount: String(m.amount), currency: String(m.currencyCode) } : null;

export function product(p: Json) {
  return { id: String(p.id), handle: String(p.handle),
    title: tidy(p.title, 200), available: p.availableForSale === true,
    type: tidy(p.productType, 100),
    ...(Array.isArray(p.tags) ? { tags: p.tags.map((t: unknown) =>
      tidy(t, 60)) } : {}),
    ...(typeof p.descriptionHtml === "string"
      ? { descriptionHtml: p.descriptionHtml.slice(0, 20_000) } : {}),
    image: p.featuredImage ? { url: String(p.featuredImage.url),
      alt: tidy(p.featuredImage.altText, 200),
      width: p.featuredImage.width ?? null,
      height: p.featuredImage.height ?? null } : null,
    from: money(p.priceRange?.minVariantPrice),
    to: money(p.priceRange?.maxVariantPrice),
    variants: (p.variants?.nodes ?? []).map((v: Json) => ({
      id: String(v.id), title: tidy(v.title, 120),
      available: v.availableForSale === true, price: money(v.price),
      compareAt: money(v.compareAtPrice),
      options: (v.selectedOptions ?? []).map((o: Json) => ({
        name: tidy(o.name, 60), value: tidy(o.value, 60) })) })) };
}

export const collection = (c: Json) => ({ id: String(c.id),
  handle: String(c.handle), title: tidy(c.title, 200),
  description: tidy(c.description, 1000),
  image: c.image ? { url: String(c.image.url),
    alt: tidy(c.image.altText, 200) } : null });

export const pageOf = (c: Json | null | undefined) => ({
  next: c?.pageInfo?.hasNextPage ? String(c.pageInfo.endCursor) : null });

export const cart = (c: Json) => ({ id: String(c.id),
  checkoutUrl: String(c.checkoutUrl), quantity: Number(c.totalQuantity),
  subtotal: money(c.cost?.subtotalAmount),
  total: money(c.cost?.totalAmount),
  checkoutCharge: money(c.cost?.checkoutChargeAmount),
  lines: (c.lines?.nodes ?? []).map((l: Json) => ({ id: String(l.id),
    quantity: Number(l.quantity), total: money(l.cost?.totalAmount),
    variant: String(l.merchandise?.id ?? ""),
    title: tidy(l.merchandise?.product?.title, 200),
    variantTitle: tidy(l.merchandise?.title, 120) })) });
