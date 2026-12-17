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
    { id: "intro", source: 0,
      screen: "None needed (text only)",
      text: { en: "You will add records to your domain. Each record is one "
                + "line in your domain's address list. The pictures show "
                + "example values. Yours will differ.",
        ar: "ستضيف سجلات إلى نطاقك. كل سجل يعني سطرًا واحدًا في قائمة "
            + "عناوين نطاقك. تعرض الصور قيمًا للمثال فقط. قد تختلف قيمك "
            + "عنها." } },
    { id: "sign-in", source: 0,
      pic: { screen: "tasjeel.sign-in", mark: "title" },
      screen: "The client login page",
      text: { en: "Open the page my.tasjeel.ae. You will see \"Secure "
                + "Client Login\".",
        ar: "افتح الصفحة my.tasjeel.ae. سترى «Secure Client Login»." } },
    { id: "log-in", source: 0,
      pic: { screen: "tasjeel.sign-in", mark: "login" },
      screen: "The Login button",
      text: { en: "Log in to your Tasjeel account. You will see your "
                + "client dashboard.",
        ar: "سجّل الدخول إلى حسابك في تسجيل. سترى لوحة حسابك." } },
    { id: "domains-menu", source: 0,
      screen: "None needed (text only)",
      text: { en: "In the menu, click \"Domains\". A short list opens.",
        ar: "في القائمة، اضغط «Domains». ستظهر قائمة قصيرة." } },
    { id: "my-domains", source: 0,
      screen: "None needed (text only)",
      text: { en: "Click \"My Domains\". You will see your domain in a list.",
        ar: "اضغط «My Domains». سترى نطاقك في قائمة." } },
    { id: "pick-domain", source: 0,
      pic: { screen: "tasjeel.pick-domain", mark: "manage" },
      screen: "One row of My Domains with its Manage button",
      text: { en: "Find {domain} in the list. Click the \"Manage\" button on "
                + "its row.",
        ar: "ابحث عن {domain} في القائمة. اضغط الزر «Manage» في صفه." } },
    { id: "open-dns", source: 0,
      pic: { screen: "tasjeel.open-dns", mark: "dns-mgmt" },
      screen: "The left menu with DNS Management",
      text: { en: "In the menu on the left, click \"DNS Management\". You "
                + "will see a page called \"DNS Manager\".",
        ar: "في القائمة اليسرى، اضغط «DNS Management». سترى صفحة باسم "
            + "«DNS Manager»." } },
    { id: "zone", source: 0,
      screen: "None needed (text only)",
      text: { en: "Does it ask \"Create DNS zone?\" If yes, click \"Yes, "
                + "Create\". Without it, no record can work.",
        ar: "هل تسأل الصفحة «Create DNS zone?»؟ إن كان كذلك فاضغط «Yes, "
            + "Create». وبدونه لا يعمل أي سجل." } },
    { id: "add-more", source: 0, each: true, after: true,
      screen: "None needed (text only)",
      text: { en: "Click \"+ Add More\". A new empty row appears at the "
                + "bottom.",
        ar: "اضغط «+ Add More». سيظهر صف فارغ جديد في الأسفل." } },
    { id: "host", source: 0, each: true,
      pic: { screen: "tasjeel.add-record", mark: "host" },
      screen: "The Host Name box",
      text: { en: "In the box \"Host Name\", type {name}. You will see it "
                + "before the domain name.",
        ar: "في الخانة «Host Name»، اكتب {name}. سترى الاسم قبل اسم "
            + "النطاق." },
      rootText: { en: "Leave the box \"Host Name\" empty. Your domain name "
                    + "shows right after the box.",
        ar: "اترك الخانة «Host Name» فارغة. يظهر اسم نطاقك بعد الخانة "
            + "مباشرة." } },
    { id: "type", source: 0, each: true,
      pic: { screen: "tasjeel.add-record", mark: "type" },
      screen: "The Type box",
      text: { en: "In the box \"Type\", choose {type}. You will see {type} "
                + "in that box. The picture is only an example.",
        ar: "في الخانة «Type»، اختر {type}. سترى {type} في هذه الخانة. "
            + "الصورة مثال فقط." } },
    { id: "value", source: 0, each: true,
      pic: { screen: "tasjeel.add-record", mark: "value" },
      screen: "The Address/Value box",
      text: { en: "In the box \"Address/Value:\", type {value}. You will see "
                + "it in that box. The picture is only an example.",
        ar: "في الخانة «Address/Value:»، اكتب {value}. سترى القيمة في "
            + "هذه الخانة. الصورة مثال فقط." } },
    { id: "save", source: 0,
      pic: { screen: "tasjeel.save", mark: "save" },
      screen: "The Save Changes button under the new rows",
      text: { en: "Click \"Save Changes\" under your new rows. Do not use "
                + "\"Reset DNS Zone!\" or \"Delete DNS Zone!\". Your new "
                + "records appear in the list.",
        ar: "اضغط «Save Changes» تحت صفوفك الجديدة. لا تستخدم «Reset DNS "
            + "Zone!» ولا «Delete DNS Zone!». ستظهر سجلاتك الجديدة في "
            + "القائمة." } },
    { id: "tell-us", source: 0,
      screen: "None needed (text only)",
      text: { en: "In the chat where you opened this guide, tell us you "
                + "have saved. We will then check your site.",
        ar: "أخبرنا في المحادثة التي فتحت منها هذا الدليل أنك حفظت "
            + "السجلات. سنتحقق بعدها من موقعك." } },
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
