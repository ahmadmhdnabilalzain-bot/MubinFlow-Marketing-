// The client's own data for the site blocks, as one site would give it.
// Names, prices and hours here belong to a made-up test client.
import { contentHash, type Post } from "@payroll/marketing-site-blog";
import type { FormSpec } from "@payroll/marketing-site-forms";
import { freeSlots, UAE_WEEK } from "@payroll/marketing-site-booking";
import type { Policy, Product } from "@payroll/marketing-site-shop";
import type { SiteData } from "../src/index";

const S = "2026-12-01";
export const form: FormSpec = {
  id: "enquiry", client: "test-client",
  business: { en: "Test Client LLC", ar: "شركة العميل التجريبي" },
  languages: ["en", "ar"], action: "/api/enquiry", phone: "optional",
  message: "optional", destination: "inbox",
  inbox: { to: "hello@test-client.example" },
};

const product = (id: string, en: string, ar: string, fils: number,
  stock = 5): Product => ({ id, name: { en, ar },
  description: { en: `${en}, hand made`, ar: `${ar}، صناعة يدوية` },
  price: { fils, statedBy: "client", statedAt: S }, stock });

export const policy: Policy = {
  merchant: { accountRef: "acct-test", ownedBy: "client",
    legalName: "Test Client LLC" },
  refund: { text: { en: "Return within 7 days, unused.",
    ar: "الإرجاع خلال ٧ أيام إذا لم يُستعمل." }, windowDays: 7,
  excluded: [], statedBy: "client" },
  delivery: { dubai: { fils: 1500, statedBy: "client", statedAt: S } },
};

const body = (lang: "en" | "ar", slug: string, title: string,
  summary: string, para: string) => ({ lang, slug, title, summary,
  paragraphs: [para], author: "Test Client",
  at: "2026-12-10T09:00:00+04:00" });

const approved = (id: string, b: ReturnType<typeof body>): Post => ({
  ...b, id, client: "test-client", status: "approved",
  approval: { by: "client-owner", contentHash: contentHash(b),
    at: "2026-12-11T09:00:00+04:00" } });

const monday = Date.parse("2026-12-21T00:00:00+04:00");
const DAY = 86_400_000;

export function site(lang: "en" | "ar"): SiteData {
  const posts = [
    approved("p1", body("en", "winter-menu", "Our winter menu",
      "What is new this season.", "We changed three dishes.")),
    approved("p2", body("ar", "winter-ar", "قائمة الشتاء",
      "ما الجديد هذا الموسم.", "غيّرنا ثلاثة أطباق.")),
    { ...body("en", "draft-only", "A draft", "Not yet.", "Not yet."),
      id: "p3", client: "test-client", status: "draft" as const },
  ];
  return {
    form,
    booking: { service: { en: "A tasting visit", ar: "زيارة تذوق" },
      action: "/api/book",
      slots: freeSlots(monday, monday + 2 * DAY, [], monday - DAY, {
        hours: UAE_WEEK,
        durationMin: 30, stepMin: 60, bufferMin: 0, leadMin: 0,
      }).slice(0, 4) },
    blog: { site: { client: "test-client", name: "Test Client",
      baseUrl: "https://test-client.example", lang }, posts },
    shop: { action: "/api/shop", products: [
      product("tea", "Saffron tea", "شاي الزعفران", 4500),
      product("gone", "Sold out", "نفد", 1000, 0)], policy },
  };
}
