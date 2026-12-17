import type { Guide } from "./guide-types";

const CF = "https://developers.cloudflare.com/dns/manage-dns-records/"
  + "how-to/create-dns-records/";

/** Cloudflare: steps from its "Manage DNS records" page. */
export const GUIDE_CLOUDFLARE: Guide = {
  id: "cloudflare", checked: true, read: "2026-12-16",
  provider: { en: "Cloudflare", ar: "كلاود فلير (Cloudflare)" },
  root: { en: "@", ar: "@" },
  fields: { A: { en: "IPv4 address", ar: "IPv4 address" },
    CNAME: { en: "Target", ar: "Target" } },
  nameServers: ["ns.cloudflare.com"],
  sources: [{ url: CF, about: "Cloudflare: Manage DNS records" }],
  steps: [
    { id: "intro", source: 0,
      screen: "None needed (text only)",
      text: { en: "You will add records to your domain. Each record is one "
                + "line in your domain's address list. The pictures show "
                + "example values. Yours will differ.",
        ar: "ستضيف سجلات إلى نطاقك. كل سجل يعني سطرًا واحدًا في قائمة "
            + "عناوين نطاقك. تعرض الصور قيمًا للمثال فقط. ستختلف قيمك "
            + "عنها." } },
    { id: "sign-in", source: 0,
      screen: "Cloudflare sign-in page",
      text: { en: "Open the page dash.cloudflare.com. You will see the "
                + "Cloudflare login page.",
        ar: "افتح الصفحة dash.cloudflare.com. سترى صفحة تسجيل الدخول إلى "
            + "كلاود فلير." } },
    { id: "log-in", source: 0,
      screen: "None needed (text only)",
      text: { en: "Log in to your Cloudflare account. You will see your "
                + "list of websites.",
        ar: "سجّل الدخول إلى حسابك في كلاود فلير. سترى قائمة مواقعك." } },
    { id: "pick-domain", source: 0,
      screen: "None needed (text only)",
      text: { en: "Click {domain} in the list. You will see a page for "
                + "that website.",
        ar: "اضغط على {domain} في القائمة. سترى صفحة خاصة بهذا الموقع." } },
    { id: "menu-dns", source: 0,
      screen: "None needed (text only)",
      text: { en: "In the menu on the left, click \"DNS\". A short list "
                + "opens below it.",
        ar: "في القائمة اليسرى، اضغط «DNS». ستظهر قائمة قصيرة تحته." } },
    { id: "open-dns", source: 0,
      pic: { screen: "cloudflare.open-dns", mark: "title" },
      screen: "The DNS records page of the domain",
      text: { en: "Click \"Records\". The page title starts with \"DNS "
                + "records for\".",
        ar: "اضغط «Records». يبدأ عنوان الصفحة بعبارة «DNS records for»." } },
    { id: "same-name", source: 0, each: true,
      pic: { screen: "cloudflare.check-list", mark: "columns" },
      screen: "The record list, Name and Type columns",
      text: { en: "Look at the \"Name\" and \"Type\" columns. Is there already "
                + "a {type} record named {name}.{domain}? If yes, do not "
                + "go on. In the chat where you opened this guide, tell "
                + "us.",
        ar: "انظر إلى العمودين «Name» و«Type». هل يوجد سجل {type} باسم "
            + "{name}.{domain}؟ إن كان كذلك فلا تتابع. أخبرنا في المحادثة "
            + "التي فتحت منها هذا الدليل." },
      rootText: { en: "Look at the \"Name\" and \"Type\" columns. Is there "
                    + "already a {type} record named {domain}? If yes, do "
                    + "not go on. In the chat where you opened this guide, "
                    + "tell us.",
        ar: "انظر إلى العمودين «Name» و«Type». هل يوجد سجل {type} باسم "
            + "{domain}؟ إن كان كذلك فلا تتابع. أخبرنا في المحادثة التي "
            + "فتحت منها هذا الدليل." } },
    { id: "add-open", source: 0, each: true,
      pic: { screen: "cloudflare.open-dns", mark: "add" },
      screen: "The records page with the Add record button",
      text: { en: "Click the blue button \"+ Add record\". A box called \"Add "
                + "record\" opens.",
        ar: "اضغط الزر الأزرق «+ Add record». سيُفتح مربع باسم «Add "
            + "record»." } },
    { id: "add-type", source: 0, each: true,
      pic: { screen: "cloudflare.add-record", mark: "type" },
      screen: "The \"Type\" box",
      text: { en: "In the box \"Type\", choose {type}. You will see {type} "
                + "in that box. The picture is only an example.",
        ar: "في الخانة «Type»، اختر {type}. سترى {type} في هذه الخانة. "
            + "الصورة مثال فقط." } },
    { id: "add-name", source: 0, each: true,
      pic: { screen: "cloudflare.add-record", mark: "name" },
      screen: "The \"Name\" box",
      text: { en: "In the box \"Name\", type {name}. The box must show only "
                + "{name}. The picture is only an example.",
        ar: "في الخانة «Name»، اكتب {name}. يجب أن تعرض الخانة {name} "
            + "فقط. الصورة مثال فقط." } },
    { id: "add-value", source: 0, each: true,
      pic: { screen: "cloudflare.add-record", mark: "value" },
      screen: "The value box",
      text: { en: "In the box \"{field}\", type {value}. You will see it in "
                + "that box. The picture is only an example. The name of "
                + "this box depends on the type.",
        ar: "في الخانة «{field}»، اكتب {value}. سترى القيمة في هذه "
            + "الخانة. الصورة مثال فقط. يعتمد اسم هذه الخانة على النوع." } },
    { id: "add-proxy", source: 0, each: true,
      pic: { screen: "cloudflare.add-record", mark: "proxy" },
      screen: "The Proxy status switch",
      text: { en: "Under \"Proxy status\" you must see \"DNS only\" and a grey "
                + "cloud. If you see \"Proxied\", click the switch.",
        ar: "تحت «Proxy status» يجب أن ترى «DNS only» وسحابة رمادية. إذا "
            + "رأيت «Proxied» فاضغط المفتاح." } },
    { id: "add-save", source: 0, each: true,
      pic: { screen: "cloudflare.add-record", mark: "save" },
      screen: "The Save button",
      text: { en: "Click \"Save\". The box closes and your record joins the "
                + "list.",
        ar: "اضغط «Save». سيُغلق المربع ويظهر سجلك في القائمة." } },
    { id: "check-list", source: 0,
      pic: { screen: "cloudflare.check-list", mark: "list" },
      screen: "The record list",
      text: { en: "Look at the list of records. You will see one new line "
                + "for each record you added.",
        ar: "انظر إلى قائمة السجلات. سترى سطرًا جديدًا لكل سجل أضفته." } },
    { id: "tell-us", source: 0,
      screen: "None needed (text only)",
      text: { en: "In the chat where you opened this guide, tell us you "
                + "have saved. We will then check your site.",
        ar: "أخبرنا في المحادثة التي فتحت منها هذا الدليل أنك حفظت "
            + "السجلات. سنتحقق بعدها من موقعك." } },
  ],
};
