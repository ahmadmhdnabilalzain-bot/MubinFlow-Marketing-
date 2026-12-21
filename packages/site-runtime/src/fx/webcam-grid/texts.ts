// Wording for the camera grid, English and Arabic. Plain statements of
// what the button does and where the picture goes; no claim about any
// law or standard.
// ARABIC: written for layout and plain meaning; the attested-usage check
// (LEDGER 4cx) is still pending.
import type { Lang } from "../../consent";

export interface CamTexts {
  dir: "ltr" | "rtl";
  on: string; off: string; again: string; note: string;
  label: string; stillLabel: string;
  idle: string; asking: string; live: string; snapshot: string;
  denied: string; unavailable: string;
}

export const EN: CamTexts = {
  dir: "ltr",
  on: "Turn on camera", off: "Turn off camera", again: "Take another",
  note: "Your picture stays on this device. Nothing is recorded or sent.",
  label: "Your camera picture drawn as a grid of squares",
  stillLabel: "A sample picture drawn as a grid of squares",
  idle: "Showing a sample picture. The camera is off.",
  asking: "Waiting for your answer in the browser...",
  live: "The camera is on.",
  snapshot: "One picture taken. The camera is off.",
  denied: "The camera was not allowed. Showing a sample picture.",
  unavailable: "No camera is available. Showing a sample picture.",
};

export const AR: CamTexts = {
  dir: "rtl",
  on: "تشغيل الكاميرا", off: "إيقاف الكاميرا", again: "التقاط صورة أخرى",
  note: "تبقى صورتك على جهازك. لا يتم تسجيل أي شيء أو إرساله.",
  label: "صورة الكاميرا مرسومة على شكل شبكة من المربعات",
  stillLabel: "صورة نموذجية مرسومة على شكل شبكة من المربعات",
  idle: "تظهر صورة نموذجية. الكاميرا متوقفة.",
  asking: "في انتظار ردّك في المتصفح...",
  live: "الكاميرا قيد التشغيل.",
  snapshot: "تم التقاط صورة واحدة. الكاميرا متوقفة.",
  denied: "لم يتم السماح بالكاميرا. تظهر صورة نموذجية.",
  unavailable: "لا توجد كاميرا متاحة. تظهر صورة نموذجية.",
};

export const textsFor = (lang: Lang): CamTexts => lang === "ar" ? AR : EN;
