import type { Guide } from "./guide-types";

const CF = "https://developers.cloudflare.com/dns/manage-dns-records/"
  + "how-to/create-dns-records/";

/** Cloudflare: steps from its "Manage DNS records" page. */
export const GUIDE_CLOUDFLARE: Guide = {
  id: "cloudflare", checked: true, read: "2026-12-16",
  provider: { en: "Cloudflare", ar: "كلاود فلير (Cloudflare)" },
  root: { en: "@", ar: "@" },
  nameServers: ["ns.cloudflare.com"],
  sources: [{ url: CF, about: "Cloudflare: Manage DNS records" }],
  steps: [
    { id: "sign-in", source: 0, screen: "Cloudflare sign-in page",
      text: { en: "Sign in to your Cloudflare account at "
        + "dash.cloudflare.com.",
      ar: "سجّل الدخول إلى حسابك في كلاود فلير عبر dash.cloudflare.com." } },
    { id: "open-dns", source: 0, screen: "Dashboard: the DNS Records page "
      + "of the domain, with the Add record button",
    text: { en: "Choose {domain}, then open the DNS Records page.",
      ar: "اختر {domain} ثم افتح صفحة سجلات DNS (DNS Records)." } },
    { id: "add-record", each: true, source: 0, screen: "The Add record "
      + "form with Type, Name, value and Proxy status filled in",
    text: { en: "Select Add record. Type: {type}. Name: {name}. "
      + "Value: {value}. Proxy status: DNS only (grey cloud). "
      + "Leave TTL as it is. Select Save.",
    ar: "اختر «Add record». النوع: {type}. الاسم: {name}. "
      + "القيمة: {value}. حالة الوكيل: DNS only (السحابة الرمادية). "
      + "اترك TTL كما هو. ثم اختر «Save»." } },
    { id: "check-list", source: 0, screen: "The record list showing the "
      + "new records",
    text: { en: "Check that the new records appear in the list. If a "
      + "record with the same name was already there, do not change it: "
      + "tell us first.",
    ar: "تأكد من ظهور السجلات الجديدة في القائمة. وإذا كان هناك سجل "
      + "بالاسم نفسه من قبل فلا تغيّره، بل أخبرنا أولًا." } },
    { id: "tell-us", source: 0, screen: "None needed (a message in our "
      + "chat)",
    text: { en: "Tell us in the chat that you have saved. We then check "
      + "that the site answers.",
    ar: "أخبرنا في المحادثة أنك حفظت السجلات، وسنتحقق بعدها من أن "
      + "الموقع يعمل." } },
  ],
};
