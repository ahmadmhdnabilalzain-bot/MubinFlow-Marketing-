// Live proof for cm-ss-families: the keepsake card and the listing strip
// as a post, a carousel and a story, English and Arabic, through the real
// renderSet (proof: true, as both families are held until judged).
// Run: node --import tsx lab/cap-map/social-static/cm-ss-families/prove.mjs
import fs from "node:fs";
import path from "node:path";
import { marketingRenderSet } from
  "../../../../packages/social-templates/src/index.ts";

const out = new URL("./out/", import.meta.url).pathname;
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const gifts = { name: "Dar Al Hilwa", handle: "@daralhilwa.ae",
  colours: { ground: "#F7EEE2", ink: "#3B2A1E", accent: "#A8452A",
    accentInk: "#FFF4E6" } };
const homes = { name: "Creek Harbour Homes", handle: "creekharbour.ae",
  colours: { ground: "#F4F1EA", ink: "#14283A", accent: "#0F5C6E",
    accentInk: "#FFFFFF" } };
const c = (headline, o = {}) => ({ copy: { headline, ...o } });
const PHONE = "+971 4 555 0100";
const sets = [
  { id: "keepsake-post-en", kind: "post", shape: "4:5", lang: "en",
    family: "keepsake", brand: gifts, slides: [c("Eid gift boxes, wrapped by hand", { kicker: "Ramadan edit",
      body: "Dates, saffron chocolate and rose Turkish delight.",
      cta: "Order a box", stat: "AED 149" })] },
  { id: "keepsake-carousel-ar", kind: "carousel", shape: "4:5", lang: "ar",
    family: "keepsake", brand: gifts, slides: [
      c("علب هدايا العيد بتغليف يدوي", { kicker: "إصدار رمضان" }),
      c("تمر وشوكولاتة بالزعفران", { body: "تشكيلة من المنتجات المحلية." }),
      c("ماء الورد واللوز", { body: "نكهة مألوفة بلمسة جديدة." }),
      c("اطلب علبتك اليوم", { cta: "اطلب الآن", body: "التوصيل داخل دبي." })] },
  { id: "keepsake-story-en", kind: "story", shape: "9:16", lang: "en",
    family: "keepsake", brand: gifts, slides: [
      c("Packed this morning", { kicker: "Dubai" }),
      c("Dates, saffron, roses", { body: "Boxed and tied by hand." }),
      c("Order for Eid", { cta: "Order a box" })] },
  { id: "listing-post-en", kind: "post", shape: "4:5", lang: "en",
    family: "listing", brand: homes, slides: [c("Marina view, 2 bed, Dubai Marina", { kicker: "Just listed",
      stat: "AED 1.95M", body: "2 beds | 3 baths | 1,240 sq ft | 1 car",
      cta: PHONE })] },
  { id: "listing-carousel-ar", kind: "carousel", shape: "4:5", lang: "ar",
    family: "listing", brand: homes, slides: [
      c("شقة بإطلالة على المرسى", { kicker: "معروض حديثا", stat: "١٫٩٥ مليون" }),
      c("مطبخ مفتوح وغرفة معيشة واسعة", { body: "تشطيب راق في كل غرفة." }),
      c("شرفة تطل على الميناء", { body: "مشاهد المساء من الطابق ٢٢." }),
      c("احجز معاينة", { cta: PHONE, body: "٢ غرف | ٣ حمامات | ١٢٤٠ قدم | موقف" })] },
  { id: "listing-story-en", kind: "story", shape: "9:16", lang: "en",
    family: "listing", brand: homes, slides: [
      c("Just listed in Dubai Marina", { kicker: "Just listed",
        stat: "AED 1.95M", body: "2 beds | 3 baths | 1,240 sq ft | 1 car",
        cta: PHONE }),
      c("Open kitchen, marina view", { stat: "AED 1.95M",
        body: "2 beds | 3 baths | 1,240 sq ft | 1 car", cta: PHONE }),
      c("Book a viewing", { cta: PHONE })] },
];
const log = [];
for (const s of sets) {
  const { id, ...plan } = s;
  const r = await marketingRenderSet({ ...plan, proof: true },
    path.join(out, id), { ext: "png" });
  log.push(`ok  ${id}: ${r.map((x) => `${x.width}x${x.height}`
    ).join(", ")}; spill: ${r.reduce((n, x) => n + x.overflow.length, 0)}`);
}
fs.writeFileSync(path.join(out, "run.txt"), log.join("\n") + "\n");
console.log(log.join("\n"));
