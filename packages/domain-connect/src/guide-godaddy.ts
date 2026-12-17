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
    { id: "intro", source: 0,
      screen: "None needed (text only)",
      text: { en: "You will add records to your domain. Each record is one "
                + "line in your domain's address list. The pictures show "
                + "example values. Yours will differ.",
        ar: "ستضيف سجلات إلى نطاقك. كل سجل يعني سطرًا واحدًا في قائمة "
            + "عناوين نطاقك. تعرض الصور قيمًا للمثال فقط. قد تختلف قيمك "
            + "عنها." } },
    { id: "open-site", source: 0,
      screen: "None needed (text only)",
      text: { en: "Open the page godaddy.com. You will see the GoDaddy "
                + "website.",
        ar: "افتح الصفحة godaddy.com. سترى موقع جودادي." } },
    { id: "sign-in", source: 0,
      pic: { screen: "godaddy.sign-in", mark: "title" },
      screen: "Domain Portfolio after sign-in",
      text: { en: "Log in to your GoDaddy account. You will see a page "
                + "called \"Domain Portfolio\".",
        ar: "سجّل الدخول إلى حسابك في جودادي. سترى صفحة باسم «Domain "
            + "Portfolio»." } },
    { id: "pick-domain", source: 0,
      pic: { screen: "godaddy.pick-domain", mark: "title" },
      screen: "The domain page",
      text: { en: "Click {domain} in the list. You will see its name at "
                + "the top of the page.",
        ar: "اضغط على {domain} في القائمة. سترى اسمه أعلى الصفحة." } },
    { id: "open-dns", source: 0,
      pic: { screen: "godaddy.open-dns", mark: "dns-tab" },
      screen: "The DNS tab",
      text: { en: "Click the tab \"DNS\". You will see more tabs appear "
                + "below it.",
        ar: "اضغط التبويب «DNS». سترى تبويبات أخرى تظهر تحته." } },
    { id: "dns-records", source: 0,
      pic: { screen: "godaddy.open-dns", mark: "subtab" },
      screen: "The DNS Records sub-tab",
      text: { en: "Click \"DNS Records\". You will see the list of your "
                + "records.",
        ar: "اضغط «DNS Records». سترى قائمة سجلاتك." } },
    { id: "add-find", source: 0, each: true,
      screen: "None needed (text only)",
      text: { en: "Scroll down until you see the button \"Add New Record\".",
        ar: "مرّر الصفحة إلى الأسفل حتى ترى الزر «Add New Record»." } },
    { id: "add-open", source: 0, each: true,
      screen: "None needed (text only)",
      text: { en: "Click \"Add New Record\". A panel called \"New Records\" "
                + "opens.",
        ar: "اضغط «Add New Record». ستُفتح لوحة باسم «New Records»." } },
    { id: "add-type", source: 0, each: true,
      pic: { screen: "godaddy.add-record", mark: "type" },
      screen: "The \"Type\" box",
      text: { en: "In the box \"Type\", choose {type}. You will see {type} "
                + "in that box. The picture is only an example.",
        ar: "في الخانة «Type»، اختر {type}. سترى {type} في هذه الخانة. "
            + "الصورة مثال فقط." } },
    { id: "add-name", source: 0, each: true,
      pic: { screen: "godaddy.add-record", mark: "name" },
      screen: "The \"Name\" box",
      text: { en: "In the box \"Name\", type {name}. The box must show only "
                + "{name}. The picture is only an example.",
        ar: "في الخانة «Name»، اكتب {name}. يجب أن تعرض الخانة {name} "
            + "فقط. الصورة مثال فقط." } },
    { id: "add-value", source: 0, each: true,
      pic: { screen: "godaddy.add-record", mark: "value" },
      screen: "The Value box",
      text: { en: "In the box \"Value\", type {value}. You will see it in "
                + "that box. The picture is only an example.",
        ar: "في الخانة «Value»، اكتب {value}. سترى القيمة في هذه الخانة. "
            + "الصورة مثال فقط." } },
    { id: "add-save", source: 0, each: true,
      pic: { screen: "godaddy.add-record", mark: "save" },
      screen: "The Save button",
      text: { en: "Click \"Save\". The panel closes and your record joins "
                + "the list.",
        ar: "اضغط «Save». ستُغلق اللوحة ويظهر سجلك في القائمة." } },
    { id: "verify", source: 0,
      screen: "None needed (text only)",
      text: { en: "Does GoDaddy ask for a code? If yes, type the code. "
                + "GoDaddy tells you where it sends it.",
        ar: "هل تطلب جودادي رمزًا؟ إن كان كذلك فاكتب الرمز. تخبرك جودادي "
            + "أين ترسله." } },
    { id: "verify-save", source: 0,
      screen: "None needed (text only)",
      text: { en: "Did you type a code? If yes, click \"Save\" again. Your "
                + "records will then show in the list.",
        ar: "هل كتبت رمزًا؟ إن كان كذلك فاضغط «Save» مرة أخرى. ثم ستظهر "
            + "سجلاتك في القائمة." } },
    { id: "check-list", source: 0,
      screen: "None needed (text only)",
      text: { en: "Look at your list of records. You will see the new "
                + "records in it.",
        ar: "انظر إلى قائمة سجلاتك. سترى السجلات الجديدة فيها." } },
    { id: "tell-us", source: 0,
      screen: "None needed (text only)",
      text: { en: "In the chat where you opened this guide, tell us you "
                + "have saved. We will then check your site.",
        ar: "أخبرنا في المحادثة التي فتحت منها هذا الدليل أنك حفظت "
            + "السجلات. سنتحقق بعدها من موقعك." } },
  ],
};
