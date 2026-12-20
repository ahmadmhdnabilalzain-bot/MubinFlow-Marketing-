// What the client reads in the zip and in the message that carries it
// (LEDGER 4qt). Plain words, English and Arabic, UAE only; nothing
// here offers to host the site: the client's own host holds it.
export type ZipFile = { path: string; bytes: number };

const EN_LINE = "This is your website. When you get a host, tell us and "
  + "we will connect it for you.";
const AR_LINE = "هذا هو موقعك. عندما تحصل على استضافة، أخبرنا وسنربطه "
  + "لك.";

/** README.txt: the line in both languages and what is inside. */
export function marketingZipReadme(name: string,
  files: readonly ZipFile[]): string {
  const list = files.map((f) => `  ${f.path}`).join("\n");
  return [`${name}`, "", EN_LINE, "", "What is inside:",
    "  index.html and the pages: your website, ready to upload",
    "  assets/: the pictures, fonts and scripts the pages use",
    "  README.txt: this note", "", "Files:", list, "",
    "To put it online, upload every file to your host, keeping the "
    + "folders as they are.", "",
    "=".repeat(40), "", AR_LINE, "", "محتويات الملف:",
    "  index.html وبقية الصفحات: موقعك جاهز للرفع",
    "  assets/: الصور والخطوط والملفات التي تستخدمها الصفحات",
    "  README.txt: هذه الملاحظة", "",
    "لنشره على الإنترنت، ارفع كل الملفات إلى استضافتك مع الإبقاء على "
    + "المجلدات كما هي.", ""].join("\n");
}

/** The message that carries the download. */
export function marketingDeliveryText(name: string) {
  return {
    en: `Your website ${name} is finished. Download it from your order `
      + `page. ${EN_LINE}`,
    ar: `موقعك ${name} جاهز. حمّله من صفحة طلبك. ${AR_LINE}` };
}

/** A friendly reminder that offers help with the link-up. */
export function marketingReminderText(name: string, days: number) {
  return {
    en: `It has been ${days} days since we delivered your website `
      + `(${name}). Whenever you have a host, tell us and we will help `
      + "you connect it. "
      + "There is nothing else to do until then.",
    ar: `مرّت ${days} يومًا على تسليم موقعك (${name}). متى حصلت على `
      + "استضافة، "
      + "أخبرنا وسنساعدك في ربط الموقع. لا شيء مطلوب منك قبل ذلك." };
}
