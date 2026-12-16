import type { Guide } from "./guide-types";

const U = "https://www.aeserver.com/support/"
  + "dns-management-tool-manage-dns-records/";

/** AEserver with its name servers (dns1 to dns3): the DNS Management
 * Tool of the client area. */
export const GUIDE_AESERVER: Guide = {
  id: "aeserver", checked: true, read: "2026-12-16",
  provider: { en: "AEserver", ar: "إي إي سيرفر (AEserver)" },
  root: { en: "@", ar: "@" },
  nameServers: ["dns1.aeserver.com", "dns2.aeserver.com",
    "dns3.aeserver.com"],
  sources: [{ url: U, about: "AEserver: DNS Management Tool" }],
  steps: [
    { id: "sign-in", source: 0, screen: "my.aeserver.com login page",
      text: { en: "Log in to your AEserver account at my.aeserver.com.",
        ar: "سجّل الدخول إلى حسابك في AEserver عبر my.aeserver.com." } },
    { id: "pick-domain", source: 0, screen: "Domains > My Domains list "
      + "with the domain name",
    text: { en: "Click Domains, then My Domains, then click {domain}.",
      ar: "اضغط «Domains» ثم «My Domains» ثم اضغط على {domain}." } },
    { id: "open-dns", source: 0, screen: "Domain page with DNS "
      + "Management under Manage in the left menu",
    text: { en: "Under Manage in the left menu, click DNS Management. "
      + "If you do not see it, click Addons and activate DNS Host "
      + "Record Management (AED 0.00, one time).",
    ar: "ضمن «Manage» في القائمة اليسرى اضغط «DNS Management». وإن لم "
      + "تجدها فاضغط «Addons» وفعّل «DNS Host Record Management» "
      + "(0.00 درهم، مرة واحدة)." } },
    { id: "add-record", each: true, source: 0, screen: "The top row of "
      + "DNS Management: Hostname, TTL, Type, Address filled in",
    text: { en: "In the top row: Hostname: {name}. TTL: {ttl}. Type: "
      + "{type}. Address: {value}. Click + Add Record.",
    ar: "في الصف العلوي: اسم المضيف (Hostname): {name}. TTL: {ttl}. "
      + "النوع: {type}. العنوان (Address): {value}. ثم اضغط "
      + "«+ Add Record»." } },
    { id: "save", source: 0, screen: "The green Save Changes button at "
      + "the bottom of the page",
    text: { en: "Click Save Changes at the bottom. If you leave the "
      + "page without saving, the changes are lost.",
    ar: "اضغط «Save Changes» أسفل الصفحة. وإذا غادرت الصفحة دون حفظ "
      + "فستضيع التغييرات." } },
    { id: "tell-us", source: 0, screen: "None needed (a message in our "
      + "chat)",
    text: { en: "Changes usually work within 15 minutes to 2 hours. "
      + "Tell us in the chat when you have saved.",
    ar: "تعمل التغييرات عادةً خلال 15 دقيقة إلى ساعتين. أخبرنا في "
      + "المحادثة عند الحفظ." } },
  ],
};
