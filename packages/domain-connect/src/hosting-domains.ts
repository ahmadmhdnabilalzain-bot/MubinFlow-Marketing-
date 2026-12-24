// Pointing the domain, for the companies with no guide of their own in
// guide-*.ts: Hostinger, e& (Etisalat), du and any other company. From
// each maker's own pages, read 24 Dec 2026. du has no self-service
// page: its own document says to ask the account manager.
import { step } from "./hosting-common";
import type { PackSection } from "./hosting-types";

const HG = "https://www.hostinger.com/support/"
  + "1583249-how-to-manage-dns-records-at-hostinger/";
const EA = "https://www.nic.ae/content.jsp?action=MDNS";
const EC = "https://www.nic.ae/content.jsp?action=MCNM";
const DU = "https://www.du.ae/files/1430802921655";

const title = { en: "Point your domain to the site",
  ar: "وجّه نطاقك إلى الموقع" };
const meaning = step("meaning", "A record is one line in your domain's "
  + "address list.", "السجل يعني سطرًا واحدًا في قائمة عناوين نطاقك.");
const values = step("values", "Use the two lines in the table above.",
  "استخدم السطرين في الجدول أعلاه.");

export const DOMAIN_HOSTINGER: PackSection = {
  id: "point-hostinger", sources: [HG], title, steps: [
    meaning, values,
    step("menu", "In the Hostinger side menu, choose \"Domains\".",
      "في قائمة Hostinger الجانبية، اختر «Domains»."),
    step("dns", "Click \"DNS\".", "اضغط «DNS»."),
    step("pick", "Select {domain}.", "اختر {domain}."),
    step("type", "In \"Manage DNS records\", choose the type A.",
      "في «Manage DNS records»، اختر النوع A."),
    step("fill", "Type @ as Name and {ip} as Value.",
      "اكتب @ في «Name» و{ip} في «Value»."),
    step("add", "Click \"Add Record\".", "اضغط «Add Record»."),
    step("www", "Add a CNAME line: Name www, Value {domain}.",
      "أضف سطر CNAME: الاسم www والقيمة {domain}."),
  ],
};

export const DOMAIN_ETISALAT: PackSection = {
  id: "point-etisalat", sources: [EA, EC], title, steps: [
    meaning, values,
    step("login", "Log in to your e& domain dashboard at nic.ae.",
      "سجّل الدخول إلى لوحة نطاقك لدى e& في nic.ae."),
    step("manage", "Search for {domain} and click \"MANAGE\".",
      "ابحث عن {domain} واضغط «MANAGE»."),
    step("edit", "Under \"DNS Manager\", click \"Edit\".",
      "تحت «DNS Manager»، اضغط «Edit»."),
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
  ],
};

export const DOMAIN_DU: PackSection = {
  id: "point-du", sources: [DU], title,
  steps: [
    step("self", "du changes domain records for you. You send a request.",
      "تغيّر du سجلات النطاق نيابةً عنك. أنت ترسل طلبًا."),
    step("send", "Send the message below to smeservices.business@du.ae.",
      "أرسل الرسالة أدناه إلى smeservices.business@du.ae."),
    step("manager", "Or give it to your du account manager.",
      "أو سلّمها لمدير حسابك لدى du."),
    step("reply", "Wait for their reply that the lines are saved.",
      "انتظر ردهم بأن الأسطر قد حُفظت."),
  ],
  message: { en: "Subject: DNS records for {domain}\n\nPlease set these "
    + "records for {domain}:\n1. Type A, name @, value {ip}\n2. Type CNAME, "
    + "name www, value {domain}\nPlease leave every MX and TXT record as it "
    + "is, so our email keeps working.\nPlease reply when done. Thank you.",
  ar: "الموضوع: سجلات DNS للنطاق {domain}\n\nنرجو ضبط السجلات التالية "
    + "للنطاق {domain}:\n1. النوع A، الاسم @، القيمة {ip}\n2. النوع CNAME، "
    + "الاسم www، القيمة {domain}\nونرجو ترك سجلات MX وTXT كما هي حتى يستمر "
    + "بريدنا بالعمل.\nونرجو الرد عند الانتهاء. وشكرًا." },
};

export const DOMAIN_OTHER: PackSection = {
  id: "point-other", sources: [], title,
  steps: [
    step("self", "We hold no guide for {company}. Send them this message.",
      "لا يتوفر لدينا دليل لشركة {company}. أرسل لهم هذه الرسالة."),
    step("send", "Send it through {company}'s own support page.",
      "أرسلها عبر صفحة الدعم لدى {company}."),
    step("reply", "Wait for their reply that the lines are saved.",
      "انتظر ردهم بأن الأسطر قد حُفظت."),
  ],
  message: DOMAIN_DU.message,
} as PackSection;
