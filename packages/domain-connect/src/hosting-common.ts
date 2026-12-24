// The parts of the hosting pack every client gets, whatever company
// they use: before you start, keeping email working, the padlock, the
// live check, undo, and whom to ask. Every value named for mail is from
// Microsoft's and Google's own pages (read 24 Dec 2026).
import type { PackSection, PackStep } from "./hosting-types";

const MS = "https://learn.microsoft.com/microsoft-365/networking/"
  + "external-domain-name-system-records";
const GO = "https://knowledge.workspace.google.com/admin/domains/"
  + "set-up-mx-records-for-google-workspace";
const SSL = "https://docs.cpanel.net/cpanel/security/ssl-tls-status/";

export const step = (id: string, en: string, ar: string): PackStep =>
  ({ id, text: { en, ar } });

export const BEFORE: PackSection = {
  id: "before", sources: [],
  title: { en: "Before you start", ar: "قبل أن تبدأ" },
  steps: [
    step("zip", "Save the file {zip} on your computer.",
      "احفظ الملف {zip} على جهازك."),
    step("login", "Find your login for {company}.",
      "جهّز بيانات دخولك إلى {company}."),
    step("never", "Keep your passwords to yourself. We never ask for them.",
      "لا تعطِ كلمات مرورك لأحد. نحن لا نطلبها أبدًا."),
    step("time", "Choose a quiet time, outside your busy hours.",
      "اختر وقتًا هادئًا خارج ساعات ذروة عملك."),
  ],
};

export const MAIL: PackSection = {
  id: "mail", sources: [MS, GO],
  title: { en: "Keep your email working", ar: "حافظ على عمل بريدك" },
  warn: { en: "Email stops if the wrong line is changed or deleted. "
    + "Change only the lines this guide names.",
  ar: "يتوقف البريد إذا غُيّر السطر الخطأ أو حُذف. لا تغيّر إلا الأسطر "
    + "التي يذكرها هذا الدليل." },
  steps: [
    step("photo", "When your records are on screen, photograph every line.",
      "عندما تظهر سجلاتك على الشاشة، صوّر كل أسطرها."),
    step("old", "Already an A or www line? Ask us before changing it.",
      "هل يوجد سطر A أو www؟ اسألنا قبل تغييره."),
    step("mx", "A line of type MX means email delivery. Leave it alone.",
      "السطر من النوع MX يعني توصيل البريد. اتركه كما هو."),
    step("txt", "Leave every line of type TXT alone. Mail checks use them.",
      "اترك كل سطر من النوع TXT كما هو. فهو يُستخدم للتحقق من البريد."),
    step("ms", "Microsoft 365: leave lines ending in "
      + "mail.protection.outlook.com.",
      "مع Microsoft 365: اترك الأسطر المنتهية بـ "
      + "mail.protection.outlook.com."),
    step("auto", "Leave the line named autodiscover alone too.",
      "اترك أيضًا السطر المسمى autodiscover."),
    step("google", "Google mail: leave lines naming smtp.google.com alone.",
      "مع بريد Google: اترك الأسطر التي تذكر smtp.google.com."),
  ],
};

export const PADLOCK_CPANEL: PackSection = {
  id: "padlock", sources: [SSL],
  title: { en: "Turn on the padlock", ar: "فعّل القفل" },
  steps: [
    step("meaning", "The padlock means the line to your site is private.",
      "القفل يعني أن الاتصال بموقعك خاص."),
    step("open", "In cPanel, open \"SSL/TLS Status\" under \"Security\".",
      "في cPanel، افتح «SSL/TLS Status» ضمن «Security»."),
    step("look", "Look for your domain. It should not show as unsecured.",
      "ابحث عن نطاقك. يجب ألا يظهر كغير محمي."),
    step("ask", "If it is unsecured, ask {company} to turn on AutoSSL.",
      "إن ظهر غير محمي، اطلب من {company} تفعيل AutoSSL."),
  ],
};

export const PADLOCK_OTHER: PackSection = {
  id: "padlock-any", sources: [],
  title: { en: "Turn on the padlock", ar: "فعّل القفل" },
  steps: [
    step("meaning", "The padlock means the line to your site is private.",
      "القفل يعني أن الاتصال بموقعك خاص."),
    step("ask", "Ask your web space company to turn on the certificate.",
      "اطلب من شركة الاستضافة تفعيل شهادة الأمان."),
  ],
};

export const PADLOCK_PAGES: PackSection = {
  id: "padlock-pages", sources: ["https://developers.cloudflare.com/pages/"
    + "configuration/custom-domains/"],
  title: { en: "The padlock", ar: "القفل" },
  steps: [
    step("meaning", "The padlock means the line to your site is private.",
      "القفل يعني أن الاتصال بموقعك خاص."),
    step("wait", "Cloudflare adds it itself. Wait until your domain shows "
      + "ready.",
      "تضيفه Cloudflare بنفسها. انتظر حتى يظهر نطاقك جاهزًا."),
  ],
};

export const CHECK: PackSection = {
  id: "check", sources: [],
  title: { en: "Check that it is live", ar: "تأكد أن الموقع يعمل" },
  steps: [
    step("phone", "On your phone, turn Wi-Fi off.",
      "على هاتفك، أغلق الواي فاي."),
    step("open", "Open https://{domain} on the phone.",
      "افتح https://{domain} على الهاتف."),
    step("see", "You should see your new site and a padlock.",
      "يجب أن ترى موقعك الجديد ومعه القفل."),
    step("www", "Open https://www.{domain} too. The same site should appear.",
      "افتح https://www.{domain} أيضًا. يجب أن يظهر الموقع نفسه."),
    step("mail", "Send an email to your work address from another account.",
      "أرسل رسالة إلى بريد عملك من حساب آخر."),
    step("reply", "Reply from your work address. Both messages should arrive.",
      "رد من بريد عملك. يجب أن تصل الرسالتان."),
    step("wait", "Not yet? Wait a few hours, then look again.",
      "لم يظهر بعد؟ انتظر بضع ساعات ثم أعد المحاولة."),
  ],
};

export const UNDO: PackSection = {
  id: "undo", sources: [],
  title: { en: "If something goes wrong: undo", ar: "إن حدث خطأ: تراجع" },
  steps: [
    step("records", "Put the old record lines back, using your photo.",
      "أعد أسطر السجلات القديمة مستعينًا بالصورة."),
    step("files", "Put your old site files back from your saved copy.",
      "أعد ملفات موقعك القديم من نسختك المحفوظة."),
    step("tell", "Tell us what you changed, in our chat.",
      "أخبرنا بما غيّرته في محادثتنا."),
  ],
};

export const HELP: PackSection = {
  id: "help", sources: [],
  title: { en: "Who to ask", ar: "من تسأل" },
  steps: [
    step("company", "For your account or password, ask {company}.",
      "لأمور الحساب أو كلمة المرور، اسأل {company}."),
    step("us", "For the site itself, ask us in the chat.",
      "لأي سؤال عن الموقع نفسه، اسألنا في المحادثة."),
    step("screens", "Send us a photo of your screen if you are stuck.",
      "إن توقفت، أرسل لنا صورة لشاشتك."),
  ],
};
