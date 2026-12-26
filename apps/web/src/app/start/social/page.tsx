import { getLocale } from "next-intl/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { serviceChat } from "../../../lib/service-chats";
import {
  Button, Card, CardHeader, Field, Input,
} from "../../../components/app";
import { SOCIAL, type Social } from "../../../lib/platforms";
import {
  filedForm, lastLanguages, orderPaid, ordersOf,
} from "../../../server/data/social-form-write";
import { appLine } from "../../../lib/app-lines";
import { requireSeat } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import { startPayment } from "../../checkout/[client]/actions";
import { firstDayOffer } from "../../../server/social-view";
import {
  sendFirstDay, sendSocialForm, sendVideoSplit,
} from "./actions";

/** The Arabic line of this page (English until its group is gated). */
const T = (k: string) => appLine("app-start-social", k, "ar");

type L = "en" | "ar";
type Q = Record<string, string | undefined>;

// A short mark for each platform in the app's own tokens (one accent);
// the name is always beside it.
const MARK: Record<Social, string> = { instagram: "Ig", facebook: "f",
  tiktok: "Tk", youtube: "Yt", x: "X", linkedin: "in", snapchat: "Sc",
  "google-business-profile": "G", threads: "@" };
const NAME: Record<Social, Record<L, string>> = {
  instagram: { en: "Instagram", ar: T("instagram") },
  facebook: { en: "Facebook", ar: T("facebook") },
  tiktok: { en: "TikTok", ar: T("tiktok") },
  youtube: { en: "YouTube", ar: T("youtube") },
  x: { en: "X", ar: T("x") },
  linkedin: { en: "LinkedIn", ar: T("linkedin") },
  snapchat: { en: "Snapchat", ar: T("snapchat") },
  "google-business-profile": { en: "Google Business Profile",
    ar: T("google-business-profile") },
  threads: { en: "Threads", ar: "Threads" } };
const GOALS: Record<string, Record<L, string>> = {
  awareness: { en: "Be known by more people",
    ar: T("be-known-by-more-people") },
  followers: { en: "Grow my followers", ar: T("grow-my-followers") },
  enquiries: { en: "Get more enquiries", ar: T("get-more-enquiries") },
  orders: { en: "Get more orders", ar: T("get-more-orders") },
  footfall: { en: "Bring people to my shop", ar: T("bring-people-to-my-shop") },
  launch: { en: "Launch something new", ar: T("launch-something-new") } };
const PACKAGES: [string, Record<L, string>, Record<L, string>][] = [
  ["1", { en: "Package 1", ar: T("package-1") },
    { en: "Three posts a week", ar: T("three-posts-a-week") }],
  ["2", { en: "Package 2", ar: T("package-2") },
    { en: "Six posts a week", ar: T("six-posts-a-week") }]];
const LANGUAGES: [string, Record<L, string>][] = [
  ["en", { en: "English", ar: T("english") }],
  ["ar", { en: "Arabic", ar: T("arabic") }],
  ["both", { en: "English and Arabic", ar: T("english-and-arabic") }]];
const W: Record<string, Record<L, string>> = {
  title: { en: "Set up your content", ar: T("set-up-your-content") },
  lead: { en: "Tick where you want to post and give each handle. On "
    + "Instagram and Facebook, each post is also shared as a "
    + "story.", ar: T("tick-where-you-want-to-post") },
  platforms: { en: "Platforms", ar: T("platforms") },
  handle: { en: "Handle", ar: T("handle") },
  goal: { en: "Your goal", ar: T("your-goal") },
  pack: { en: "How many posts", ar: T("how-many-posts") },
  languages: { en: "Language of your posts",
    ar: T("language-of-your-posts") },
  dialect: { en: "Arabic dialect, if you want one",
    ar: T("arabic-dialect") },
  send: { en: "Save", ar: T("save") },
  price: { en: "Your price", ar: T("your-price") },
  priceLater: { en: "The price is shown before you pay.",
    ar: T("price-later") },
  month: { en: "a month, paid in advance", ar: T("a-month-paid-in-advance") },
  pay: { en: "Pay now", ar: T("pay-now") },
  payWait: { en: "You can pay once your brief is confirmed.",
    ar: T("you-can-pay-once-your-brief") },
  done: { en: "Saved", ar: T("saved") },
  doneBody: { en: "We have your choices. The next step is a short chat "
    + "about your photos, music and voice.",
    ar: T("we-have-your-choices-the-next") },
  studyWaits: { en: "Your page study starts once payment is received.",
    ar: T("your-page-study-starts-once-payment") },
  none: { en: "There is no order to set up yet.",
    ar: T("there-is-no-order-to-set") },
  "missing-handle": { en: "Give the handle for",
    ar: T("give-the-handle-for") },
  "bad-handle": { en: "Give the handle, not a link, for",
    ar: T("give-the-handle-not-a-link") },
  "no-platform": { en: "Tick at least one platform.",
    ar: T("tick-at-least-one-platform") },
  "bad-goal": { en: "Choose a goal.", ar: T("choose-a-goal") },
  "bad-package": { en: "Choose a package.", ar: T("choose-a-package") },
  "already-filed": { en: "This order is already set up.",
    ar: T("this-order-is-already-set-up") },
  "too-many": { en: "Too many tries. Please wait a little.",
    ar: T("too-many-tries-please-wait-a") },
  other: { en: "This could not be saved. Please try again.",
    ar: T("this-could-not-be-saved-please") } };

function Mark({ p }: { p: Social }) {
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
  const last = order ? await lastLanguages(seat, orders, order) : undefined;
  const ticked = q["l"]
    ?? (last && (last.length > 1 ? "both" : last[0]));
  const world = await signupWorld();
  const cost = (n: number) => { const f = world.socialPrice(n);
    return f === null ? null : world.showAed(f); };
  const picked = Number(filed?.ok && filed.value ? filed.value.package
    : q["package"]);
  const payable = done && order && seat.client
    ? (await world.flow.payState(seat.client, order)).ok : false;
  const own = ["first-day", "split", "bad-first-day", "bad-split"];
  // the address only picks a line: its own words are never shown
  const e = q["e"] ? (Object.hasOwn(W, q["e"]) || own.includes(q["e"])
    ? q["e"] : "other") : null;
  const offer = order && seat.client
    ? await firstDayOffer(seat, seat.client, order) : undefined;
  const fd = (k: string) => appLine("social", `start.firstday${k}`, lang);
  const splitRule = appLine("social", "start.split.hint", lang);
  const at = q["p"] && (SOCIAL as readonly string[]).includes(q["p"])
    ? NAME[q["p"] as Social][lang] : "";
  return <main
    className="app-scope mx-auto max-w-3xl px-4 pb-24 pt-6 md:px-8">
    <h1 className="app-t-h1">{w("title")}</h1>
    <p className="app-t-lead mt-1">{w("lead")}</p>
    {order && offer && done ? <Card className="mt-6"
      data-testid="first-day">
      <form action={sendFirstDay} className="grid gap-3">
        <input type="hidden" name="order" value={order} />
        <h2 className="app-t-h3">{fd("")}</h2>
        <p className="app-t-small">{fd(".hint")}</p>
        {e === "first-day" ? <p role="alert" data-testid="first-day-error"
          className="app-t-small text-app-bad">{fd(".hint")}</p> : null}
        <Field id="first-day" label={fd("")}>
          <Input type="date" name="day" required min={offer.earliest}
            defaultValue={q["fd"] ?? ""} /></Field>
        {offer.paid ? null : <p className="app-t-small"
          data-testid="first-day-note">{offer.note
            ? fd(".after") : ""}</p>}
        <Button type="submit" variant="secondary">{fd(".save")}</Button>
      </form></Card> : null}
    {order && offer && done && picked === 2 ? <Card className="mt-6"
      data-testid="video-split"><form action={sendVideoSplit}
        className="grid gap-3">
        <input type="hidden" name="order" value={order} />
        <h2 className="app-t-h3">{appLine("social", "start.split", lang)}
        </h2>
        <p className="app-t-small">{appLine("social", "start.split.hint",
          lang)}</p>
        {e === "split" ? <p role="alert" data-testid="split-error"
          className="app-t-small text-app-bad">{splitRule}</p> : null}
        <Field id="split-motion" label={appLine("social",
          "start.split.motion", lang)}><Input type="number" name="motion"
          min={0} max={12} defaultValue={q["sp"] ?? "6"} /></Field>
        <Field id="split-cinematic" label={appLine("social",
          "start.split.cinematic", lang)}><Input type="number"
          name="cinematic" min={0} max={12}
          defaultValue={q["sp"] ? String(12 - Number(q["sp"])) : "6"} />
        </Field>
        <Button type="submit" variant="secondary">{appLine("social",
          "start.split.save", lang)}</Button>
      </form></Card> : null}
    {!order ? <p className="mt-6" data-testid="none">{w("none")}</p>
      : done ? <Card className="mt-6" role="status" data-testid="done">
        <CardHeader title={w("done")} hint={w("doneBody")} />
        {cost(picked) ? <p className="mt-3" data-testid="price">
          {w("price")}: <b dir="ltr">{cost(picked)}</b> {w("month")}</p>
          : <p className="mt-3" data-testid="price-later">
            {w("priceLater")}</p>}
        {payable ? <form action={startPayment}
          className="mt-3" data-testid="pay">
          <input type="hidden" name="client" value={seat.client ?? ""} />
          <input type="hidden" name="order" value={order} />
          <Button type="submit" size="lg" block>{w("pay")}</Button></form>
          : cost(picked) ? <p className="app-t-small mt-2"
            data-testid="pay-wait">{w("payWait")}</p> : null}
        <Button asChild variant="secondary" className="mt-3">
          <Link data-testid="chat-link"
            href="/client/chat?service=social-content">
            {serviceChat("social-content")?.name[lang]}</Link></Button>
        {paid ? null : <p className="app-t-small mt-3"
          data-testid="study-waits">{w("studyWaits")}</p>}</Card>
        : <Card className="mt-6"><form action={sendSocialForm}
          className="grid gap-6" data-testid="social-form">
          <input type="hidden" name="order" value={order} />
          {e && !own.includes(e) ? <p role="alert"
            className="app-t-small text-app-bad" data-testid="error">
            {w(e)} {e.endsWith("handle") ? at : ""}</p> : null}
          <fieldset className="grid gap-3"><legend className="app-t-h3">
            {w("platforms")}</legend>
            {SOCIAL.map((p) => <div key={p}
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
          <fieldset className="grid gap-2" data-testid="languages">
            <legend className="app-t-h3">{w("languages")}</legend>
            {LANGUAGES.map(([k, v]) => <label key={k}
              className="flex min-h-11 items-center gap-3">
              <input type="radio" name="languages" value={k} required
                defaultChecked={ticked === k} />{v[lang]}
            </label>)}
            <Field id="dialect" label={w("dialect")}>
              <Input name="dialect" maxLength={40} /></Field>
          </fieldset>
          {PACKAGES.some(([k]) => cost(Number(k))) ? <div
            data-testid="price">
            <p className="app-t-h3">{w("price")}</p>
            {PACKAGES.map(([k, n]) => <p key={k} id={`price-${k}`}
              data-picked={String(picked) === k ? "1" : undefined}>
              {n[lang]}: <b dir="ltr">{cost(Number(k))}</b>{" "}
              {w("month")}</p>)}</div>
            : <p data-testid="price-later">{w("priceLater")}</p>}
          {offer ? <fieldset className="grid gap-2"
            data-testid="first-day-field">
            <legend className="app-t-h3">{fd("")}</legend>
            <p className="app-t-small">{fd(".hint")}</p>
            {e === "bad-first-day" ? <p role="alert" className={
              "app-t-small text-app-bad"}>{fd(".hint")}</p> : null}
            <Input type="date" name="firstDay" required
              min={offer.earliest} defaultValue={q["fd"] ?? ""}
              aria-label={fd("")} />
            <p className="app-t-small">{fd(".after")}</p></fieldset> : null}
          <fieldset className="grid gap-2" data-testid="split-field">
            <legend className="app-t-h3">{appLine("social",
              "start.split", lang)}</legend>
            <p className="app-t-small">{appLine("social",
              "start.split.hint", lang)}</p>
            {e === "bad-split" ? <p role="alert" className={
              "app-t-small text-app-bad"}>{splitRule}</p> : null}
            <Input type="number" name="motion" min={0} max={12}
              defaultValue="6" aria-label={appLine("social",
                "start.split.motion", lang)} />
            <Input type="number" name="cinematic" min={0} max={12}
              defaultValue="6" aria-label={appLine("social",
                "start.split.cinematic", lang)} />
          </fieldset>
          <Button type="submit" size="lg" block>{w("send")}</Button>
        </form></Card>}
  </main>;
}
