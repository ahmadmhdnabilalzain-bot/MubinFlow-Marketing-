// The words around the steps on the pack's pages, English and Arabic.
import type { Text } from "./guide-types";

export const PACK_LABELS: Record<"title" | "for" | "lead" | "site"
  | "holder" | "server" | "type" | "name" | "value" | "lines" | "sources"
  | "draft" | "done" | "files" | "time", Text> = {
  title: { en: "Put your website online", ar: "انشر موقعك على الإنترنت" },
  for: { en: "Prepared for", ar: "أُعدّ خصيصًا لـ" },
  lead: { en: "Follow the parts in order. Tick each box as you go.",
    ar: "اتبع الأقسام بالترتيب. ضع علامة في كل مربع بعد إتمامه." },
  site: { en: "Your website address", ar: "عنوان موقعك" },
  holder: { en: "Company that holds your domain",
    ar: "الشركة المسجِّلة لنطاقك" },
  files: { en: "Your site files", ar: "ملفات موقعك" },
  server: { en: "Server address", ar: "عنوان الخادم" },
  lines: { en: "The two lines your domain needs",
    ar: "السطران اللذان يحتاجهما نطاقك" },
  type: { en: "Type", ar: "النوع" },
  name: { en: "Name", ar: "الاسم" },
  value: { en: "Value", ar: "القيمة" },
  sources: { en: "Where each step comes from: the company's own pages, "
    + "read on 24 December 2026.",
  ar: "مصدر الخطوات: صفحات المساعدة لدى الشركات، وقد قُرئت في 24 ديسمبر "
    + "2026." },
  done: { en: "When every box that applies is ticked, your site is live.",
    ar: "عند وضع العلامة في كل مربع ينطبق عليك يكون موقعك منشورًا." },
  time: { en: "Your part takes about 30 to 60 minutes (our estimate).",
    ar: "يستغرق دورك من 30 إلى 60 دقيقة تقريبًا (تقديرنا)." },
  draft: { en: "DRAFT: Arabic not yet checked", ar: "مسودة: لم تُراجَع "
    + "العربية بعد" },
};
