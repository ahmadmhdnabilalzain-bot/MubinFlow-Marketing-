import type { Guide } from "./guide-types";

const ADD = "https://tasjeel.ae/support-articles/dns/add-edit-dns-records/";
const WHERE = "https://tasjeel.ae/support-articles/dns/where-edit-dns/";

const tell = { id: "tell-us", source: 0, screen: "None needed (a message "
  + "in our chat)",
text: { en: "Changes usually work within a couple of hours. Tell us in "
  + "the chat when you have saved.",
ar: "تعمل التغييرات عادةً خلال ساعتين تقريبًا. أخبرنا في المحادثة عند "
  + "حفظ السجلات." } } as const;

const sources = [{ url: ADD, about: "Tasjeel.ae: Add or edit DNS records" },
  { url: WHERE, about: "Tasjeel.ae: Where to edit your DNS" }];

/** Tasjeel.ae with its default name servers (ns3, ns4): the client
 * area's DNS Management. */
export const GUIDE_TASJEEL: Guide = {
  id: "tasjeel", checked: true, read: "2026-12-16", sources,
  provider: { en: "Tasjeel.ae", ar: "تسجيل (Tasjeel.ae)" },
  root: { en: "(leave the box empty)", ar: "(اترك الخانة فارغة)" },
  nameServers: ["ns3.tasjeel.ae", "ns4.tasjeel.ae"],
  steps: [
    { id: "sign-in", source: 0, screen: "Client area sign-in at "
      + "my.tasjeel.ae",
    text: { en: "Log in to your client area at my.tasjeel.ae.",
      ar: "سجّل الدخول إلى منطقة العميل على my.tasjeel.ae." } },
    { id: "pick-domain", source: 0, screen: "Domains > My Domains with "
      + "the domain and its Manage button",
    text: { en: "Click Domains, then My Domains, then click {domain}.",
      ar: "اضغط «Domains» ثم «My Domains» ثم اضغط على {domain}." } },
    { id: "open-dns", source: 0, screen: "The domain page with DNS "
      + "Management in the left menu",
    text: { en: "Click DNS Management in the menu on the left.",
      ar: "اضغط «DNS Management» في القائمة اليسرى." } },
    { id: "zone", source: 0, screen: "The 'Create DNS zone?' question "
      + "with the Yes, Create button",
    text: { en: "If it asks whether to create DNS for the domain, click "
      + "Yes, Create. Until you do, no record can work.",
    ar: "إذا سألك النظام عن إنشاء DNS للنطاق فاضغط «Yes, Create». "
      + "ولا يعمل أي سجل قبل ذلك." } },
    { id: "add-record", each: true, source: 0, screen: "DNS Management "
      + "with the empty row at the bottom filled in",
    text: { en: "In the empty row at the bottom: Name: {name}. Type: "
      + "{type}. Value: {value}.",
    ar: "في الصف الفارغ أسفل الصفحة: «Name»: {name}. «Type»: {type}. "
      + "«Value»: {value}." } },
    { id: "save", source: 0, screen: "DNS Management with the Save "
      + "Changes button",
    text: { en: "Click Save Changes.", ar: "اضغط «Save Changes»." } },
    tell,
  ],
};

/** Tasjeel.ae hosting name servers: cPanel's Zone Editor. */
export const GUIDE_TASJEEL_CPANEL: Guide = {
  id: "tasjeel-cpanel", checked: true, read: "2026-12-16", sources,
  provider: { en: "Tasjeel.ae hosting (cPanel)",
    ar: "استضافة تسجيل (cPanel)" },
  root: { en: "(the domain itself)", ar: "(النطاق نفسه)" },
  nameServers: ["ns5.tasjeel.ae", "ns6.tasjeel.ae", "ns7.tasjeel.ae",
    "ns8.tasjeel.ae", "mysecurecloudhost.com"],
  steps: [
    { id: "sign-in", source: 0, screen: "Client area with the hosting "
      + "plan and its Log in to cPanel button",
    text: { en: "Open your hosting plan in the client area and choose "
      + "Log in to cPanel.",
    ar: "افتح خطة الاستضافة في منطقة العميل واختر «Log in to cPanel»." } },
    { id: "open-zone", source: 0, screen: "cPanel Domains > Zone Editor "
      + "with Manage next to the domain",
    text: { en: "Go to Domains, then Zone Editor, and click Manage next "
      + "to {domain}.",
    ar: "انتقل إلى «Domains» ثم «Zone Editor» واضغط «Manage» بجانب "
      + "{domain}." } },
    { id: "add-record", each: true, source: 0, screen: "Zone Editor's "
      + "Add Record form filled in",
    text: { en: "Click + Add Record. Type: {type}. Name: {name}. "
      + "Value: {value}. Click Add Record.",
    ar: "اضغط «‎+ Add Record». «Type»: {type}. «Name»: {name}. «Value»: "
      + "{value}. ثم اضغط «Add Record»." } },
    tell,
  ],
};
