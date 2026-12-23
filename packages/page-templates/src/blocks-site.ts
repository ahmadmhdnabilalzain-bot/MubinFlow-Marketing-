// The four site blocks: an enquiry form, a booking picker, the blog's
// posts and a shop. Each draws only the client's own data (see
// site-data.ts) through the site-* packages and has no sample.
import type { MarketingBlock, MarketingBlockCtx } from "./types";
import { esc } from "./html";
import { FormSpec, renderBlock } from "@payroll/marketing-site-forms";
import { when } from "@payroll/marketing-site-booking";
import { dirOf, isApproved, langTag, newestFirst, postPath }
  from "@payroll/marketing-site-blog";
import { money } from "@payroll/marketing-site-shop";

const need = <T,>(v: T | undefined, what: string, id: string): T => {
  if (v === undefined) throw new Error(`${id} needs the client's ${what}`);
  return v;
};

const WORDS = {
  en: { form: "Send us an enquiry", book: "Book a time",
    free: "Free times", none: "No free times just now.",
    name: "Full name", contact: "Mobile or email", take: "Book this time",
    blog: "Latest from us", shop: "Our shop", add: "Add to cart",
    refund: "Refund policy" },
  ar: { form: "أرسل لنا استفسارك", book: "احجز موعداً",
    free: "المواعيد المتاحة", none: "لا توجد مواعيد متاحة الآن.",
    name: "اسمك", contact: "الجوال أو البريد", take: "احجز هذا الموعد",
    blog: "آخر أخبارنا", shop: "متجرنا", add: "أضف إلى السلة",
    refund: "سياسة الاسترداد" },
} as const;

const section = (id: string, title: string, inner: string): string =>
  `<section class="mt-sec" id="${id}"><div class="mt-wrap">`
  + `<h2>${esc(title)}</h2>${inner}</div></section>`;

const form = (c: MarketingBlockCtx): string => {
  const spec = FormSpec.parse(need(c.site?.form, "form spec", "site-form"));
  if (!spec.languages.includes(c.lang)) {
    throw new Error(`site-form does not speak ${c.lang}`);
  }
  return section("enquiry", WORDS[c.lang].form,
    `<div class="mt-site mt-site-form">${renderBlock(spec, c.lang)}</div>`);
};

const booking = (c: MarketingBlockCtx): string => {
  const d = need(c.site?.booking, "booking data", "site-booking");
  if (!FormSpec.shape.action.safeParse(d.action).success) {
    throw new Error("site-booking needs a real address to post to");
  }
  const w = WORDS[c.lang];
  const slots = d.slots.length === 0 ? `<p class="mt-muted">${w.none}</p>`
    : d.slots.map((s, i) => `<label class="mt-slot"><input type="radio" `
      + `name="start" value="${s.start}" ${i === 0 ? "required " : ""}>`
      + ` <span>${esc(when(s, c.lang))}</span></label>`).join("");
  return section("booking", `${w.book}: ${d.service[c.lang]}`,
    `<form class="mt-form mt-site mt-site-booking" method="post" `
    + `data-mt-send="" `
    + `action="${esc(d.action)}" lang="${c.lang}"><fieldset>`
    + `<legend>${w.free}</legend>${slots}</fieldset>`
    + `<label>${w.name}<input name="name" autocomplete="name" required>`
    + `</label><label>${w.contact}<input name="contact" required>`
    + `</label><input type="hidden" name="lang" value="${c.lang}">`
    + `<button class="mt-btn pri" type="submit">${w.take}</button>`
    + `</form>`);
};

const blog = (c: MarketingBlockCtx): string => {
  const d = need(c.site?.blog, "blog posts", "site-blog");
  const live = newestFirst(d.posts.filter((p) => isApproved(p)));
  const items = live.map((p) => `<li class="mt-card" lang="${
    langTag(p.lang)}" dir="${dirOf(p.lang)}"><a href="${
    esc(postPath(d.site, p.slug))}"><bdi>${esc(p.title)}</bdi></a><p `
    + `class="mt-muted">${esc(p.summary)}</p><small>${p.at.slice(0, 10)}`
    + `</small></li>`).join("");
  return section("blog", WORDS[c.lang].blog,
    `<ul class="mt-site mt-site-blog">${items}</ul>`);
};

const shop = (c: MarketingBlockCtx): string => {
  const d = need(c.site?.shop, "products and policy", "site-shop");
  if (!FormSpec.shape.action.safeParse(d.action).success) {
    throw new Error("site-shop needs a real address to order at");
  }
  const w = WORDS[c.lang];
  const cards = d.products.filter((p) => p.stock > 0).map((p) =>
    `<article class="mt-card" data-product="${esc(p.id)}"><h3>${
      esc(p.name[c.lang])}</h3><p class="mt-muted">${
      esc(p.description[c.lang])}</p><strong>${
      money(p.price.fils, c.lang)}</strong><form method="get" `
    + `action="${esc(d.action)}"><input type="hidden" name="lang" value="${
      c.lang}"><input type="hidden" name="add" value="${
      esc(p.id)}"><button class="mt-btn pri" type="submit">${w.add}`
    + `</button></form></article>`).join("");
  return section("shop", w.shop,
    `<div class="mt-grid mt-site mt-site-shop" style="--cols:3">${cards}`
    + `</div><p class="mt-muted"><b>${w.refund}:</b> ${
      esc(d.policy.refund.text[c.lang])}</p>`);
};

const B = (id: string, name: string,
  render: MarketingBlock["render"]): MarketingBlock =>
  ({ id, name, controls: [], render });

export const SITE_BLOCKS: MarketingBlock[] = [
  B("site-form", "Enquiry form (client's own)", form),
  B("site-booking", "Booking picker (client's own)", booking),
  B("site-blog", "Blog posts (client's own)", blog),
  B("site-shop", "Shop (client's own)", shop),
];
