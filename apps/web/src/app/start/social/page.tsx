import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import {
  Button, Card, CardHeader, Field, Input,
} from "../../../components/app";
import { POSTING, type Posting } from "../../../lib/platforms";
import {
  filedForm, orderPaid, ordersOf,
} from "../../../server/data/social-form-write";
import { requireSeat } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import { startPayment } from "../../checkout/[client]/actions";
import { sendSocialForm } from "./actions";

type L = "en" | "ar";
type Q = Record<string, string | undefined>;

// A short mark for each platform in the app's own tokens (one accent);
// the name is always beside it.
const MARK: Record<Posting, string> = { instagram: "Ig", facebook: "f",
  tiktok: "Tk", youtube: "Yt", x: "X", linkedin: "in", snapchat: "Sc",
  "google-business-profile": "G" };
const NAME: Record<Posting, Record<L, string>> = {
  instagram: { en: "Instagram", ar: "إنستغرام" },
  facebook: { en: "Facebook", ar: "فيسبوك" },
  tiktok: { en: "TikTok", ar: "تيك توك" },
  youtube: { en: "YouTube", ar: "يوتيوب" },
  x: { en: "X", ar: "إكس" },
  linkedin: { en: "LinkedIn", ar: "لينكدإن" },
  snapchat: { en: "Snapchat", ar: "سناب شات" },
  "google-business-profile": { en: "Google Business Profile",
    ar: "ملف النشاط التجاري على غوغل" } };
const GOALS: Record<string, Record<L, string>> = {
  awareness: { en: "Be known by more people",
    ar: "التعريف بنشاطي لجمهور أوسع" },
  followers: { en: "Grow my followers", ar: "زيادة المتابعين" },
  enquiries: { en: "Get more enquiries", ar: "الحصول على استفسارات أكثر" },
  orders: { en: "Get more orders", ar: "الحصول على طلبات أكثر" },
  footfall: { en: "Bring people to my shop", ar: "جذب الزوار إلى متجري" },
  launch: { en: "Launch something new", ar: "إطلاق منتج أو خدمة جديدة" } };
const PACKAGES: [string, Record<L, string>, Record<L, string>][] = [
  ["1", { en: "Package 1", ar: "الباقة الأولى" },
    { en: "Four posts a week", ar: "أربعة منشورات في الأسبوع" }],
  ["2", { en: "Package 2", ar: "الباقة الثانية" },
    { en: "Seven posts a week", ar: "سبعة منشورات في الأسبوع" }]];
const W: Record<string, Record<L, string>> = {
  title: { en: "Set up your content", ar: "إعداد المحتوى الخاص بك" },
  lead: { en: "Tick where you want to post and give each handle. Every post "
    + "is also shared as a story.", ar: "حدّد المنصات التي تريد النشر عليها "
    + "وأدخل اسم الحساب لكل منصة. كل منشور يُشارك أيضًا كقصة." },
  platforms: { en: "Platforms", ar: "المنصات" },
  handle: { en: "Handle", ar: "اسم الحساب" },
  goal: { en: "Your goal", ar: "هدفك" },
  pack: { en: "How many posts", ar: "عدد المنشورات" },
  send: { en: "Save", ar: "حفظ" },
  price: { en: "Your price", ar: "السعر" },
  month: { en: "a month, paid in advance", ar: "شهريًا، يُدفع مقدّمًا" },
  pay: { en: "Pay now", ar: "ادفع الآن" },
  payWait: { en: "You can pay once your brief is confirmed.",
    ar: "يمكنك الدفع بعد تأكيد الملخص." },
  done: { en: "Saved", ar: "تم الحفظ" },
  doneBody: { en: "We have your choices. The next step is a short chat "
    + "about your photos, music and voice.", ar: "وصلتنا اختياراتك. الخطوة "
    + "التالية محادثة قصيرة عن صورك وموسيقاك وصوتك." },
  studyWaits: { en: "Your page study starts once payment is received.",
    ar: "تبدأ دراسة صفحتك فور استلام الدفعة." },
  none: { en: "There is no order to set up yet.",
    ar: "لا يوجد طلب لإعداده بعد." },
  "missing-handle": { en: "Give the handle for",
    ar: "أدخل اسم الحساب لمنصة" },
  "bad-handle": { en: "Give the handle, not a link, for",
    ar: "أدخل اسم الحساب لا الرابط لمنصة" },
  "no-platform": { en: "Tick at least one platform.",
    ar: "حدّد منصة واحدة على الأقل." },
  "bad-goal": { en: "Choose a goal.", ar: "اختر هدفًا." },
  "bad-package": { en: "Choose a package.", ar: "اختر باقة." },
  "already-filed": { en: "This order is already set up.",
    ar: "تم إعداد هذا الطلب من قبل." },
  "too-many": { en: "Too many tries. Please wait a little.",
    ar: "محاولات كثيرة. يرجى الانتظار قليلًا." },
  other: { en: "This could not be saved. Please try again.",
    ar: "تعذّر الحفظ. يرجى المحاولة مرة أخرى." } };

function Mark({ p }: { p: Posting }) {
  return <span aria-hidden data-logo={p} className={"inline-flex size-8 "
    + "items-center justify-center rounded-lg bg-app-sunken "
    + "text-xs font-bold text-app-ink"}>{MARK[p]}</span>;
}

/** The content order's form (SOC-17): platforms with handles, a preset
 * goal, package 1 or 2. The price of the picked package comes last
 * (4vf), from the one price table, and the client pays on this page. */
export default async function SocialStart({ searchParams }:
  { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const seat = await requireSeat();
  if (!seat.client) redirect("/owner");
  const lang: L = (await getLocale()) === "ar" ? "ar" : "en";
  const w = (k: string) => W[k]![lang];
  const orders = await ordersOf(seat);
  const order = q["order"] && orders.includes(q["order"]) ? q["order"]
    : orders[0];
  const filed = order ? await filedForm(seat, order) : null;
  const paid = order ? await orderPaid(seat, order) : true;
  const done = q["r"] === "ok" || (filed?.ok && filed.value !== undefined);
  const world = await signupWorld();
  const cost = (n: number) => { const f = world.socialPrice(n);
    return f === null ? null : world.showAed(f); };
  const picked = Number(filed?.ok && filed.value ? filed.value.package
    : q["package"]);
  const payable = done && order && seat.client
    ? (await world.flow.payState(seat.client, order)).ok : false;
  const e = q["e"] ? (q["e"] in W ? q["e"] : "other") : null;
  const at = q["p"] && (POSTING as readonly string[]).includes(q["p"])
    ? NAME[q["p"] as Posting][lang] : "";
  return <main
    className="app-scope mx-auto max-w-3xl px-4 pb-24 pt-6 md:px-8">
    <h1 className="app-t-h1">{w("title")}</h1>
    <p className="app-t-lead mt-1">{w("lead")}</p>
    {!order ? <p className="mt-6" data-testid="none">{w("none")}</p>
      : done ? <Card className="mt-6" role="status" data-testid="done">
        <CardHeader title={w("done")} hint={w("doneBody")} />
        {cost(picked) ? <p className="mt-3" data-testid="price">
          {w("price")}: <b dir="ltr">{cost(picked)}</b> {w("month")}</p>
          : null}
        {cost(picked) ? payable ? <form action={startPayment}
          className="mt-3" data-testid="pay">
          <input type="hidden" name="client" value={seat.client ?? ""} />
          <input type="hidden" name="order" value={order} />
          <Button type="submit" size="lg" block>{w("pay")}</Button></form>
          : <p className="app-t-small mt-2" data-testid="pay-wait">
            {w("payWait")}</p>
            : null}
        {paid ? null : <p className="app-t-small mt-3"
          data-testid="study-waits">{w("studyWaits")}</p>}</Card>
        : <Card className="mt-6"><form action={sendSocialForm}
          className="grid gap-6" data-testid="social-form">
          <input type="hidden" name="order" value={order} />
          {e ? <p role="alert" className="app-t-small text-app-bad"
            data-testid="error">{w(e)} {e.endsWith("handle") ? at : ""}</p>
            : null}
          <fieldset className="grid gap-3"><legend className="app-t-h3">
            {w("platforms")}</legend>
            {POSTING.map((p) => <div key={p}
              className="flex flex-wrap items-end gap-3">
              <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" name={`on-${p}`}
                  defaultChecked={q[`h-${p}`] !== undefined} />
                <Mark p={p} />{NAME[p][lang]}</label>
              <Field id={`handle-${p}`} label={w("handle")}>
                <Input name={`handle-${p}`} dir="ltr" maxLength={60}
                  defaultValue={q[`h-${p}`] ?? ""} /></Field>
            </div>)}</fieldset>
          <fieldset className="grid gap-2"><legend className="app-t-h3">
            {w("goal")}</legend>
            {Object.entries(GOALS).map(([k, v]) => <label key={k}
              className="flex min-h-11 items-center gap-3">
              <input type="radio" name="goal" value={k} required
                defaultChecked={q["goal"] === k} />{v[lang]}</label>)}
          </fieldset>
          <fieldset className="grid gap-2"><legend className="app-t-h3">
            {w("pack")}</legend>
            {PACKAGES.map(([k, n, d]) => <label key={k}
              className="flex min-h-11 items-center gap-3">
              <input type="radio" name="package" value={k} required
                id={`pkg-${k}`}
                defaultChecked={q["package"] === k} />
              <span><strong>{n[lang]}</strong> {d[lang]}</span></label>)}
          </fieldset>
          {PACKAGES.some(([k]) => cost(Number(k))) ? <div
            data-testid="price">
            <p className="app-t-h3">{w("price")}</p>
            {PACKAGES.map(([k, n]) => <p key={k} id={`price-${k}`}
              data-picked={String(picked) === k ? "1" : undefined}>
              {n[lang]}: <b dir="ltr">{cost(Number(k))}</b>{" "}
              {w("month")}</p>)}</div> : null}
          <Button type="submit" size="lg" block>{w("send")}</Button>
        </form></Card>}
  </main>;
}
