// Where the site's files go, by the client's hosting. Each step is from
// that maker's own help page, read 24 Dec 2026; we host nothing (4qt).
import { step } from "./hosting-common";
import type { FilesHost, PackSection } from "./hosting-types";

const CP = "https://docs.cpanel.net/cpanel/files/file-manager/";
const HG = "https://www.hostinger.com/support/"
  + "4548688-basic-actions-in-the-file-manager-in-hostinger/";
const CF = "https://developers.cloudflare.com/pages/get-started/"
  + "direct-upload/";

const title = { en: "Put your site files online",
  ar: "ارفع ملفات موقعك" };
// our zip also holds guide/, reports/ and README.txt, which must not be
// left where the public can open them
const tidy = step("tidy", "Delete guide, reports and README.txt from that "
  + "folder.", "احذف guide وreports وREADME.txt من ذلك المجلد.");
const private_ = step("private", "They are for you, not for visitors.",
  "فهي لك أنت، وليست لزوار الموقع.");
const keep = step("keep", "Save a copy of your old files first.",
  "احفظ نسخة من ملفاتك القديمة أولًا.");

export const FILES: Record<FilesHost, PackSection> = {
  cpanel: { id: "files-cpanel", sources: [CP], title, steps: [
    step("open", "Log in to cPanel. You will see its home page.",
      "سجّل الدخول إلى cPanel. ستظهر لك صفحته الرئيسية."),
    step("fm", "Under \"Files\", click \"File Manager\".",
      "ضمن «Files»، اضغط «File Manager»."),
    step("folder", "Open the folder public_html. It holds your website.",
      "افتح المجلد public_html. فهو يحوي موقعك."),
    step("select", "Select the old files in that folder.",
      "حدد الملفات القديمة في ذلك المجلد."),
    step("copy", "Click \"Compress\" to keep a copy of them.",
      "اضغط «Compress» للاحتفاظ بنسخة منها."),
    step("upload", "Click \"Upload\" in the top bar.",
      "اضغط «Upload» في الشريط العلوي."),
    step("file", "In the upload box, choose {zip}.",
      "في مربع الرفع، اختر {zip}."),
    step("pick", "Select {zip} in the folder.", "حدد {zip} في المجلد."),
    step("extract", "Click \"Extract\".", "اضغط «Extract»."),
    step("top", "You should see index.html directly inside public_html.",
      "يجب أن ترى الملف index.html داخل public_html مباشرة."),
    tidy, private_,
  ] },
  hostinger: { id: "files-hostinger", sources: [HG], title, steps: [
    step("login", "Log in to your Hostinger account.",
      "سجّل الدخول إلى حسابك في Hostinger."),
    step("site", "In the Hostinger dashboard, open your website.",
      "في لوحة Hostinger، افتح موقعك."),
    step("fm", "In the side menu, click \"Files\", then \"File Manager\".",
      "في القائمة الجانبية، اضغط «Files» ثم «File Manager»."),
    keep,
    step("upload", "Click \"Upload\" in the top bar.",
      "اضغط «Upload» في الشريط العلوي."),
    step("file", "In the upload box, choose {zip}.",
      "في مربع الرفع، اختر {zip}."),
    step("menu", "Open the menu beside {zip}.",
      "افتح القائمة بجانب {zip}."),
    step("extract", "Click \"Extract here\".", "اضغط «Extract here»."),
    step("top", "You should see index.html in your website's folder.",
      "يجب أن ترى الملف index.html في مجلد موقعك."),
    tidy, private_,
    step("deploy", "If you see a \"Deploy\" button, click it.",
      "إن ظهر زر «Deploy» فاضغطه."),
  ] },
  "cloudflare-pages": { id: "files-pages", sources: [CF], title, steps: [
    step("unzip", "On your computer, unzip {zip} into a new folder.",
      "على جهازك، فك ضغط {zip} في مجلد جديد."),
    step("clean", "Delete guide, reports and README.txt from that folder.",
      "احذف guide وreports وREADME.txt من ذلك المجلد."),
    step("menu", "In Cloudflare, open the \"Workers & Pages\" page.",
      "في Cloudflare، افتح صفحة «Workers & Pages»."),
    step("create", "Click \"Create application\", then \"Get started\".",
      "اضغط «Create application» ثم «Get started»."),
    step("drag", "Click \"Drag and drop your files\".",
      "اضغط «Drag and drop your files»."),
    step("name", "Type a project name in the box.",
      "اكتب اسمًا للمشروع في الخانة."),
    step("drop", "Drag the unzipped folder onto the upload area.",
      "اسحب المجلد بعد فك ضغطه إلى منطقة الرفع."),
    step("deploy", "Click \"Deploy site\".", "اضغط «Deploy site»."),
    step("see", "Cloudflare shows a web address ending in pages.dev.",
      "ستعرض Cloudflare عنوانًا ينتهي بـ pages.dev."),
  ] },
  other: { id: "files-other", sources: [], title, steps: [
    step("ask", "Ask your web space company for its file manager.",
      "اسأل شركة الاستضافة عن مدير الملفات لديها."),
    step("folder", "Ask which folder your website is served from.",
      "اسألهم من أي مجلد يُعرض موقعك."),
    keep,
    step("upload", "Upload {zip} to that folder.",
      "ارفع الملف {zip} إلى ذلك المجلد."),
    step("extract", "Use \"Extract\" or \"Unzip\" on {zip}.",
      "استخدم «Extract» أو «Unzip» على الملف {zip}."),
    step("top", "index.html must sit directly in that folder.",
      "يجب أن يكون الملف index.html في ذلك المجلد مباشرة."),
    tidy, private_,
  ] },
};

export const DOMAIN_PAGES: PackSection = {
  id: "point-pages", sources: ["https://developers.cloudflare.com/pages/"
    + "configuration/custom-domains/"],
  title: { en: "Connect your domain to the site", ar: "اربط نطاقك بالموقع" },
  steps: [
    step("project", "In \"Workers & Pages\", click your new project.",
      "في «Workers & Pages»، اضغط على مشروعك الجديد."),
    step("tab", "Click \"Custom domains\".", "اضغط «Custom domains»."),
    step("setup", "Click \"Set up a custom domain\".",
      "اضغط «Set up a custom domain»."),
    step("type", "Type {domain}, then follow the screen.",
      "اكتب {domain} ثم اتبع ما يظهر على الشاشة."),
    step("www", "Repeat the last two steps with www.{domain}.",
      "كرر الخطوتين الأخيرتين مع www.{domain}."),
  ],
};
