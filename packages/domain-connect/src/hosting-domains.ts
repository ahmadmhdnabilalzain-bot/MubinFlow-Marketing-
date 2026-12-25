// Opening the records and adding the missing lines, for Hostinger, e&
// (Etisalat) and AEserver, and the messages for du and any other company.
// From each maker's own pages, read 24 Dec 2026. du has no self-service
// page: its own document says to ask the account manager.
import { note, step } from "./hosting-common";
import type { PackSection, PackStep } from "./hosting-types";

const HG = "https://www.hostinger.com/support/"
  + "1583249-how-to-manage-dns-records-at-hostinger/";
const EA = "https://www.nic.ae/content.jsp?action=MDNS";
const EC = "https://www.nic.ae/content.jsp?action=MCNM";
const DU = "https://www.du.ae/files/1430802921655";

const AE = "https://www.aeserver.com/support/"
  + "dns-management-tool-manage-dns-records/";
export const OPEN_TITLE = { en: "Open your domain's records",
  ar: "افتح سجلات نطاقك" };
export const ADD_TITLE = { en: "Add the lines that are missing",
  ar: "أضف الأسطر الناقصة" };
const meaning = note("meaning", "A record is one line in your domain's "
  + "address list.", "السجل يعني سطرًا واحدًا في قائمة عناوين نطاقك.");
const skip = note("skip", "Add only the line you do not have yet.",
  "أضف فقط السطر غير الموجود لديك.");

export type OwnSteps = { open: PackSection; add: PackSection };
const own = (id: string, sources: string[], open: PackStep[],
  add: PackStep[]): OwnSteps => ({
  open: { id: `open-${id}`, sources, title: OPEN_TITLE,
    steps: [meaning, ...open] },
  add: { id: `add-${id}`, sources, title: ADD_TITLE,
    steps: [skip, ...add] } });

export const DOMAIN_HOSTINGER = own("hostinger", [HG], [
  step("menu", "In the Hostinger side menu, choose \"Domains\".",
    "في قائمة Hostinger الجانبية، اختر «Domains»."),
  step("dns", "Click \"DNS\".", "اضغط «DNS»."),
  step("pick", "Select {domain}.", "اختر {domain}."),
], [
  step("type", "In \"Manage DNS records\", choose the type A.",
    "في «Manage DNS records»، اختر النوع A."),
  step("fill", "Type @ as Name and {ip} as Value.",
    "اكتب @ في «Name» و{ip} في «Value»."),
  step("add", "Click \"Add Record\".", "اضغط «Add Record»."),
  step("www", "Add a CNAME line: Name www, Value {domain}.",
    "أضف سطر CNAME: الاسم www والقيمة {domain}."),
]);

export const DOMAIN_ETISALAT = own("etisalat", [EA, EC], [
  step("login", "Log in to your e& domain dashboard at nic.ae.",
    "سجّل الدخول إلى لوحة نطاقك لدى e& في nic.ae."),
  step("manage", "Search for {domain} and click \"MANAGE\".",
    "ابحث عن {domain} واضغط «MANAGE»."),
  step("edit", "Under \"DNS Manager\", click \"Edit\".",
    "تحت «DNS Manager»، اضغط «Edit»."),
], [
  step("a", "Click \"ADD MORE DNS RECORD\".",
    "اضغط «ADD MORE DNS RECORD»."),
  step("kind", "In the new line, choose the type A.",
    "في السطر الجديد، اختر النوع A."),
  step("fill", "Put {ip} as the address for your domain.",
    "ضع {ip} عنوانًا لنطاقك."),
  step("cname", "Click \"ADD MORE CNAME\" for www pointing to {domain}.",
    "اضغط «ADD MORE CNAME» ليشير www إلى {domain}."),
  step("save", "Save your change with the button on the page.",
    "احفظ التغيير بالزر الموجود في الصفحة."),
]);

export const DOMAIN_AESERVER = own("aeserver", [AE], [
  step("login", "Log in at my.aeserver.com.",
    "سجّل الدخول في my.aeserver.com."),
  step("pick", "Open the page of the domain {domain}.",
    "افتح صفحة النطاق {domain}."),
  step("dns", "Under \"Manage\", click \"DNS Management\".",
    "ضمن «Manage»، اضغط «DNS Management»."),
  step("addon", "Not there? Add the free \"DNS Management\" addon first.",
    "غير موجود؟ أضف أولًا إضافة «DNS Management» المجانية."),
  note("ns", "This works only if your domain uses AEserver's name servers.",
    "يعمل هذا فقط إذا كان نطاقك يستخدم خوادم أسماء AEserver."),
], [
  step("host", "In the top row, type @ as \"Hostname\".",
    "في الصف العلوي، اكتب @ في «Hostname»."),
  step("kind", "Choose the type A.", "اختر النوع A."),
  step("address", "Type {ip} as \"Address\".",
    "اكتب {ip} في «Address»."),
  step("add", "Click \"+ Add Record\".", "اضغط «+ Add Record»."),
  step("www", "Add one more: Hostname www, type CNAME, Address {domain}.",
    "أضف سطرًا آخر: الاسم www والنوع CNAME والقيمة {domain}."),
  step("save", "Click \"Save Changes\".", "اضغط «Save Changes»."),
]);

const ASK_TITLE = { en: "Ask for your records first",
  ar: "اطلب سجلاتك أولًا" };
const CHANGE_TITLE = { en: "Then ask for the change",
  ar: "ثم اطلب التغيير" };
const ASK = { en: "Subject: DNS records for {domain}\n\nPlease send me every "
  + "DNS record now set for {domain}.\nPlease change nothing yet. Thank you.",
ar: "الموضوع: سجلات DNS للنطاق {domain}\n\nنرجو إرسال كل سجلات DNS "
  + "المضبوطة حاليًا للنطاق {domain}.\nونرجو عدم تغيير أي شيء الآن. وشكرًا." };
const CHANGE = { en: "Subject: DNS records for {domain}\n\nPlease replace the "
  + "present A and www records for {domain} with:\n1. Type A, name @, value "
  + "{ip}\n2. Type CNAME, name www, value {domain}\nPlease remove any other A "
  + "or AAAA record for @ and www.\nPlease leave every MX and TXT record as it "
  + "is, so our email keeps working.\nPlease reply when done. Thank you.",
ar: "الموضوع: سجلات DNS للنطاق {domain}\n\nنرجو استبدال سجلات A وwww "
  + "الحالية للنطاق {domain} بما يلي:\n1. النوع A، الاسم @، القيمة {ip}\n"
  + "2. النوع CNAME، الاسم www، القيمة {domain}\nونرجو حذف أي سجل A أو AAAA "
  + "آخر للاسم @ وwww.\nونرجو ترك سجلات MX وTXT كما هي حتى يستمر بريدنا "
  + "بالعمل.\nونرجو الرد عند الانتهاء. وشكرًا." };

/** du and others change the lines themselves: two messages. */
const asked = (id: string, sources: string[], first: PackStep[],
  send: PackStep): { ask: PackSection; change: PackSection } => ({
  ask: { id: `ask-${id}`, sources, title: ASK_TITLE, message: ASK,
    steps: [...first, send,
      step("wait", "Wait for their reply with the list.",
        "انتظر ردهم بالقائمة.")] },
  change: { id: `change-${id}`, sources, title: CHANGE_TITLE,
    message: CHANGE, steps: [
      step("send", "Email is safe? Send this second message the same way.",
        "البريد سليم؟ أرسل هذه الرسالة الثانية بالطريقة نفسها."),
      step("reply", "Wait for their reply that the lines are saved.",
        "انتظر ردهم بأن الأسطر قد حُفظت."),
    ] } });

export const DOMAIN_DU = asked("du", [DU], [
  note("self", "du changes domain records for you. You send a request.",
    "تغيّر du سجلات النطاق نيابةً عنك. أنت ترسل طلبًا."),
], step("send", "Send this message to smeservices.business@du.ae.",
  "أرسل هذه الرسالة إلى smeservices.business@du.ae."));

export const DOMAIN_OTHER = asked("other", [], [
  note("self", "We hold no guide for {company}. They change the lines.",
    "لا يتوفر لدينا دليل لشركة {company}. هم يغيّرون الأسطر."),
], step("send", "Send this message through {company}'s own support page.",
  "أرسل هذه الرسالة عبر صفحة الدعم لدى {company}."));
