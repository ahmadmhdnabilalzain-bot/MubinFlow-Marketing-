import type { Guide } from "./guide-types";

const A = "https://www.godaddy.com/help/add-an-a-record-19238";
const C = "https://www.godaddy.com/help/add-a-cname-record-19236";

/** GoDaddy: steps from its "Add an A record" and "Add a CNAME record"
 * pages. They apply when the domain uses GoDaddy name servers. */
export const GUIDE_GODADDY: Guide = {
  id: "godaddy", checked: true, read: "2026-12-16",
  provider: { en: "GoDaddy", ar: "جودادي (GoDaddy)" },
  root: { en: "@", ar: "@" },
  nameServers: ["domaincontrol.com"],
  sources: [{ url: A, about: "GoDaddy: Add an A record" },
    { url: C, about: "GoDaddy: Add a CNAME record" }],
  steps: [
    { id: "sign-in", source: 0, screen: "GoDaddy Domain Portfolio, "
      + "after sign-in",
    text: { en: "Sign in to your GoDaddy Domain Portfolio.",
      ar: "سجّل الدخول إلى «Domain Portfolio» في حسابك على جودادي." } },
    { id: "pick-domain", source: 0, screen: "Domain list with {domain} "
      + "selected (Domain Settings page)",
    text: { en: "Select {domain} to open its Domain Settings page.",
      ar: "اختر {domain} لفتح صفحة إعدادات النطاق (Domain Settings)." } },
    { id: "open-dns", source: 0, screen: "Domain Settings with the DNS "
      + "tab selected",
    text: { en: "Select DNS to see your DNS records.",
      ar: "اختر «DNS» لعرض سجلات DNS." } },
    { id: "add-record", each: true, source: 0, screen: "Add New Record "
      + "form with Type, Name, Value and TTL filled in",
    text: { en: "Select Add New Record, then choose {type} from the Type "
      + "menu. Name: {name}. Value: {value}. TTL: leave the default "
      + "(1 hour). Select Save.",
    ar: "اختر «Add New Record» ثم اختر {type} من قائمة النوع. "
      + "الاسم: {name}. القيمة: {value}. TTL: اترك القيمة الافتراضية "
      + "(ساعة واحدة). ثم اختر «Save»." } },
    { id: "verify", source: 0, screen: "The verification code prompt "
      + "(shown only when Domain Protection is on)",
    text: { en: "If GoDaddy asks for a code (Domain Protection), enter "
      + "the code it sends you, then save again.",
    ar: "إذا طلبت جودادي رمز تحقق (بسبب Domain Protection) فأدخل "
      + "الرمز الذي ترسله لك ثم احفظ مرة أخرى." } },
    { id: "tell-us", source: 0, screen: "None needed (a message in our "
      + "chat)",
    text: { en: "Most changes work within an hour but can take up to 48 "
      + "hours. Tell us in the chat when you have saved.",
    ar: "تعمل معظم التغييرات خلال ساعة، وقد تستغرق حتى 48 ساعة. "
      + "أخبرنا في المحادثة عند حفظ السجلات." } },
  ],
};
