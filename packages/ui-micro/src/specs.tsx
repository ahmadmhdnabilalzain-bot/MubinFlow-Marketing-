// The registry: one entry per control, with its tuning schema and a
// sample in each language (UAE copy) that the gallery and tests use.
import { useState, type ReactNode } from "react";
import type { MicroLang } from "./strings";
import type { Bi, Tune, TuneSchema } from "./tune";
import { Accordion, ACCORDION_SCHEMA, Modal, MODAL_SCHEMA }
  from "./components/panels";
import { Breadcrumb, BREADCRUMB_SCHEMA, Pagination, PAGINATION_SCHEMA }
  from "./components/nav";
import { Input, INPUT_SCHEMA, Selector, SELECTOR_SCHEMA, Tooltip,
  TOOLTIP_SCHEMA } from "./components/fields";
import { Range, RANGE_SCHEMA, Stepper, STEPPER_SCHEMA }
  from "./components/values";
import { Checkbox, CHECKBOX_SCHEMA, Switch, SWITCH_SCHEMA }
  from "./components/toggles";

export type SampleProps = { lang: MicroLang; tune: Partial<Tune> };
export type MicroSpec = { id: string; title: Bi; schema: TuneSchema;
  Sample: (p: SampleProps) => ReactNode };

type Pair = { en: string; ar: string };
const pick = (l: MicroLang, p: Pair) => p[l];

const TEXT = {
  alerts: { en: "Payment alerts", ar: "تنبيهات الدفع" },
  terms: { en: "I accept the terms of service",
    ar: "أوافق على شروط الخدمة" },
  budget: { en: "Daily ad budget (AED)", ar: "ميزانية الإعلان اليومية (د.إ)" },
  guests: { en: "Guests", ar: "عدد الضيوف" },
  phone: { en: "Mobile number", ar: "رقم الجوال" },
  phoneHint: { en: "UAE number, for example +971 50 123 4567",
    ar: "رقم إماراتي، مثال: +971 50 123 4567" },
  emirate: { en: "Emirate", ar: "الإمارة" },
  tipBtn: { en: "Emirates ID", ar: "الهوية الإماراتية" },
  tip: { en: "Needed once to verify your trade licence holder.",
    ar: "مطلوبة مرة واحدة للتحقق من صاحب الرخصة التجارية." },
  modal: { en: "Confirm the booking", ar: "تأكيد الحجز" },
  modalOpen: { en: "Open dialog", ar: "فتح النافذة" },
  modalBody: { en: "Your table at Dubai Marina is held for 15 minutes.",
    ar: "طاولتك في دبي مارينا محجوزة لمدة ١٥ دقيقة." },
} satisfies Record<string, Pair>;

const CITIES = (l: MicroLang) => [
  { value: "dxb", label: l === "ar" ? "دبي" : "Dubai" },
  { value: "auh", label: l === "ar" ? "أبوظبي" : "Abu Dhabi" },
  { value: "shj", label: l === "ar" ? "الشارقة" : "Sharjah" },
];

const CRUMBS = (l: MicroLang) => l === "ar"
  ? ["الرئيسية", "الخدمات", "التراخيص", "الرخص التجارية", "تجديد الرخصة"]
  : ["Home", "Services", "Licences", "Trade licences", "Renew licence"];

const FAQ = (l: MicroLang) => l === "ar"
  ? [{ title: "كيف أجدد رخصتي التجارية؟",
      body: "ارفع المستندات المطلوبة وسنرسل لك التأكيد خلال يوم عمل." },
    { title: "هل أحتاج إلى الهوية الإماراتية؟",
      body: "نعم، لصاحب الرخصة أو الوكيل المفوّض." },
    { title: "ما أوقات الدعم؟",
      body: "من الأحد إلى الخميس، بتوقيت الإمارات." }]
  : [{ title: "How do I renew my trade licence?",
      body: "Upload the documents and we confirm within one working day." },
    { title: "Do I need my Emirates ID?",
      body: "Yes, for the licence holder or the authorised agent." },
    { title: "When is support open?",
      body: "Sunday to Thursday, UAE time." }];

function ModalSample(p: SampleProps): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="mu mu-btn" data-primary
        onClick={() => setOpen(true)}>{pick(p.lang, TEXT.modalOpen)}
      </button>
      <Modal lang={p.lang} tune={p.tune} open={open}
        title={pick(p.lang, TEXT.modal)} onClose={() => setOpen(false)}>
        {pick(p.lang, TEXT.modalBody)}</Modal>
    </>
  );
}

export const MICRO_SPECS: readonly MicroSpec[] = [
  { id: "switch", title: { en: "Switch", ar: "مفتاح تبديل" },
    schema: SWITCH_SCHEMA, Sample: (p) => <Switch lang={p.lang}
      tune={p.tune} label={pick(p.lang, TEXT.alerts)} /> },
  { id: "checkbox", title: { en: "Checkbox", ar: "خانة اختيار" },
    schema: CHECKBOX_SCHEMA, Sample: (p) => <Checkbox lang={p.lang}
      tune={p.tune} label={pick(p.lang, TEXT.terms)} /> },
  { id: "range", title: { en: "Range", ar: "شريط مدى" },
    schema: RANGE_SCHEMA, Sample: (p) => <Range lang={p.lang}
      tune={p.tune} defaultValue={40} label={pick(p.lang, TEXT.budget)} /> },
  { id: "stepper", title: { en: "Stepper", ar: "عدّاد" },
    schema: STEPPER_SCHEMA, Sample: (p) => <Stepper lang={p.lang}
      tune={p.tune} defaultValue={2} label={pick(p.lang, TEXT.guests)} /> },
  { id: "tooltip", title: { en: "Tooltip", ar: "تلميح" },
    schema: TOOLTIP_SCHEMA, Sample: (p) => <div style={{ paddingBlock:
      "64px", textAlign: "center" }}><Tooltip lang={p.lang} tune={p.tune}
      trigger={pick(p.lang, TEXT.tipBtn)} tip={pick(p.lang, TEXT.tip)} />
      </div> },
  { id: "input", title: { en: "Input", ar: "حقل إدخال" },
    schema: INPUT_SCHEMA, Sample: (p) => <Input lang={p.lang} ltr
      tune={p.tune} type="tel" defaultValue="+971 50 123 4567"
      label={pick(p.lang, TEXT.phone)}
      hint={pick(p.lang, TEXT.phoneHint)} /> },
  { id: "selector", title: { en: "Selector", ar: "محدّد" },
    schema: SELECTOR_SCHEMA, Sample: (p) => <Selector lang={p.lang}
      tune={p.tune} label={pick(p.lang, TEXT.emirate)}
      options={CITIES(p.lang)} /> },
  { id: "pagination", title: { en: "Pagination", ar: "ترقيم الصفحات" },
    schema: PAGINATION_SCHEMA, Sample: (p) => <Pagination lang={p.lang}
      tune={p.tune} total={12} defaultPage={5} /> },
  { id: "breadcrumb", title: { en: "Breadcrumb", ar: "مسار التنقل" },
    schema: BREADCRUMB_SCHEMA, Sample: (p) => <Breadcrumb lang={p.lang}
      tune={p.tune} items={CRUMBS(p.lang).map((label) => ({ label }))} /> },
  { id: "accordion", title: { en: "Accordion", ar: "أكورديون" },
    schema: ACCORDION_SCHEMA, Sample: (p) => <Accordion lang={p.lang}
      tune={p.tune} items={FAQ(p.lang)} /> },
  { id: "modal", title: { en: "Modal", ar: "نافذة منبثقة" },
    schema: MODAL_SCHEMA, Sample: (p) => <ModalSample {...p} /> },
];
