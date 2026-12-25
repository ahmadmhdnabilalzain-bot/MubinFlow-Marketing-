import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import {
  Button, Card, CardHeader, Field, Input,
} from "../../../components/app";
import {
  filedSearchForm, searchOrdersOf,
} from "../../../server/data/search-form-write";
import { appLine } from "../../../lib/app-lines";
import { requireSeat } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import { startPayment } from "../../checkout/[client]/actions";
import { sendSearchForm } from "./actions";
import { AREAS, GOALS, SECTORS, W, type Pair } from "./words";

type L = "en" | "ar";
/** The languages offered, in the words the content form already has. */
const lines = (k: string): Pair => ({ en: appLine("app-start-social", k,
  "en"), ar: appLine("app-start-social", k, "ar") });
const LANGUAGES: [string, Pair][] = [["en", lines("english")],
  ["ar", lines("arabic")], ["both", lines("english-and-arabic")]];
type Q = Record<string, string | string[] | undefined>;
const list = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];
const one = (v: string | string[] | undefined) => list(v)[0] ?? "";

function Pick({ name, items, lang, kind, on }: { name: string;
  items: [string, Pair][]; lang: L; kind: "radio" | "checkbox";
  on: string[] }) {
  return <>{items.map(([k, v]) => <label key={k}
    className="flex min-h-11 items-center gap-3">
    <input type={kind} name={name} value={k} id={`${name}-${k}`}
      required={kind === "radio"} defaultChecked={on.includes(k)} />
    {v[lang]}</label>)}</>;
}

/** The search order's form: site address, sector, areas of the UAE and
 * goals. Filing it is the client's brief; the client pays on this page
 * once the brief is confirmed, and the site check starts after that. */
export default async function SeoStart({ searchParams }:
  { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const seat = await requireSeat();
  if (!seat.client) redirect("/owner");
  const lang: L = (await getLocale()) === "ar" ? "ar" : "en";
  const w = (k: string) => W[k]![lang];
  const orders = await searchOrdersOf(seat);
  const asked = one(q["order"]);
  const order = asked && orders.includes(asked) ? asked : orders[0];
  const filed = order ? await filedSearchForm(seat, order) : null;
  const done = one(q["r"]) === "ok" || (filed?.ok && filed.value !== undefined);
  const world = await signupWorld();
  const payable = done && order && seat.client
    ? (await world.flow.payState(seat.client, order)).ok : false;
  const code = one(q["e"]);
  const e = code ? (code in W ? code : "other") : null;
  return <main
    className="app-scope mx-auto max-w-3xl px-4 pb-24 pt-6 md:px-8">
    <h1 className="app-t-h1">{w("title")}</h1>
    <p className="app-t-lead mt-1">{w("lead")}</p>
    {!order ? <p className="mt-6" data-testid="none">{w("none")}</p>
      : done ? <Card className="mt-6" role="status" data-testid="done">
        <CardHeader title={w("done")} hint={w("doneBody")} />
        {payable ? <form action={startPayment} className="mt-3"
          data-testid="pay">
          <input type="hidden" name="client" value={seat.client ?? ""} />
          <input type="hidden" name="order" value={order} />
          <Button type="submit" size="lg" block>{w("pay")}</Button></form>
          : <p className="app-t-small mt-2" data-testid="pay-wait">
            {w("payWait")}</p>}</Card>
        : <Card className="mt-6"><form action={sendSearchForm}
          className="grid gap-6" data-testid="search-form">
          <input type="hidden" name="order" value={order} />
          {e ? <p role="alert" className="app-t-small text-app-bad"
            data-testid="error">{w(e)}</p> : null}
          <Field id="site" label={w("site")}>
            <Input name="site" dir="ltr" maxLength={200} required
              defaultValue={one(q["site"])} /></Field>
          <fieldset className="grid gap-2"><legend className="app-t-h3">
            {w("sector")}</legend>
            <Pick name="sector" items={SECTORS} lang={lang} kind="radio"
              on={[one(q["sector"])]} /></fieldset>
          <fieldset className="grid gap-2"><legend className="app-t-h3">
            {w("areas")}</legend>
            <Pick name="area" items={AREAS} lang={lang} kind="checkbox"
              on={list(q["a"])} /></fieldset>
          <fieldset className="grid gap-2"><legend className="app-t-h3">
            {w("goals")}</legend>
            <Pick name="goal" items={GOALS} lang={lang} kind="checkbox"
              on={list(q["g"])} /></fieldset>
          <fieldset className="grid gap-2" data-testid="languages">
            <legend className="app-t-h3">{w("language")}</legend>
            <Pick name="languages" items={LANGUAGES} lang={lang}
              kind="radio" on={[one(q["languages"])]} /></fieldset>
          <Button type="submit" size="lg" block>{w("send")}</Button>
        </form></Card>}
  </main>;
}
