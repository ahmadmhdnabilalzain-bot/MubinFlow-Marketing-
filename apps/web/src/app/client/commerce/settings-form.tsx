// What the client says about their own booking page and shop. Nothing is
// filled in for them.
import { Fragment } from "react";
import { Button, Card } from "../../../components/app";
import type { CommerceSettings } from "../../../server/commerce-node";
import { saveCommerce } from "./actions";
import { DAY_IDS, EMIRATE_IDS, rowsFor } from "./read-form";
import type { Say } from "./words";
import { clientLine } from "../../../../../../org/client-arabic/lines";
import type { Locale } from "../../../i18n/config";

const BOX = "app-focus block min-h-11 w-full min-w-0 rounded-md border "
  + "border-[var(--app-line)] bg-transparent px-3";

/** What a refused save had typed, which stands before what is saved. */
type Typed = Record<string, string> | undefined;

const Field = ({ name, label, value, type = "text", typed }: {
  name: string; label: string; value?: string | number | undefined;
  type?: string; typed: Typed }) =>
  <label className="app-t-label block min-w-0">{label}
    <input className={BOX} dir="auto" name={name} type={type}
      defaultValue={typed?.[name] ?? value}
      {...(type === "number" ? { min: 0, step: "any" } : {})} /></label>;

const aedOf = (fils?: number) => fils === undefined ? undefined : fils / 100;

function Booking({ v, say, locale, typed }: { say: Say; locale: Locale;
  v: CommerceSettings["booking"]; typed: Typed }) {
  return <Card className="grid gap-3 p-5 sm:grid-cols-2">
    <Field typed={typed}
        name="serviceEn" label={say("serviceEn")} value={v?.service.en} />
    <Field typed={typed}
        name="serviceAr" label={say("serviceAr")} value={v?.service.ar} />
    <Field typed={typed} name="minutes" label={say("minutes")} type="number"
      value={v?.durationMin ?? 30} />
    <Field typed={typed} name="closed" label={say("closed")}
      value={v?.closed.join(" ")} />
    <fieldset className="grid min-w-0 gap-2 sm:col-span-2">
      <legend className="app-t-label">{say("days")}</legend>
      {DAY_IDS.map((d) => {
        const day = clientLine(`site-booking.${["sun", "mon", "tue", "wed",
          "thu", "fri", "sat"][Number(d)]}`)[locale];
        return <div key={d} className="grid grid-cols-2 items-end gap-2">
          <span className="col-span-2">{day}</span>
          {["", "b"].map((x, n) => <Fragment key={x}>
            <Field typed={typed}
        name={`from${d}${x}`} label={say("from")} type="time"
              value={v?.open[d]?.[n]?.from} />
            <Field typed={typed}
        name={`to${d}${x}`} label={say("to")} type="time"
              value={v?.open[d]?.[n]?.to} />
          </Fragment>)}
        </div>;
      })}
    </fieldset>
  </Card>;
}

function Shop({ v, say, locale, typed }: { say: Say; locale: Locale;
  v: CommerceSettings["shop"]; typed: Typed }) {
  return <Card className="grid gap-3 p-5">
    <Field typed={typed} name="seller" label={say("seller")}
      value={v?.seller} />
    <label className="app-t-label block">{say("vatLabel")}
      <select className={BOX} name="vat"
        defaultValue={typed?.vat ?? v?.vat ?? ""}>
        <option value="">—</option>
        <option value="included">{say("vatIncludedChoice")}</option>
        <option value="none">{say("vatNoneChoice")}</option>
      </select></label>
    <h3 className="app-t-label">{say("products")}</h3>
    <p className="app-t-small">{say("stockNote")}</p>
    {Array.from({ length: rowsFor(v?.products.length ?? 0) }, (_, i) => {
      const p = v?.products[i];
      return <div key={i} className="grid gap-2 sm:grid-cols-4">
        <input type="hidden" name={`id${i}`} value={p?.id ?? ""} />
        <Field typed={typed}
        name={`en${i}`} label={say("productEn")} value={p?.name.en} />
        <Field typed={typed}
        name={`ar${i}`} label={say("productAr")} value={p?.name.ar} />
        <Field typed={typed}
        name={`price${i}`} label={say("price")} type="number"
          value={aedOf(p?.priceFils)} />
        <Field typed={typed}
        name={`stock${i}`} label={say("stock")} type="number"
          value={p?.stock} />
      </div>;
    })}
    <fieldset className="grid gap-2 sm:grid-cols-3">
      <legend className="app-t-label">{say("fees")}</legend>
      {EMIRATE_IDS.map((e) => <Field typed={typed} key={e} name={`fee-${e}`}
        label={clientLine(`site-shop.${e}`)[locale]} type="number"
        value={aedOf(v?.delivery[e])} />)}
    </fieldset>
    <Field typed={typed}
        name="refundEn" label={say("refundEn")} value={v?.returns.en} />
    <Field typed={typed}
        name="refundAr" label={say("refundAr")} value={v?.returns.ar} />
    <Field typed={typed}
        name="refundDays" label={say("refundDays")} type="number"
      value={v?.returns.windowDays} />
  </Card>;
}

export function SettingsForm({ value, say, locale, typed }: {
  value: CommerceSettings | undefined; say: Say; locale: Locale;
  typed?: Typed }) {
  return <form action={saveCommerce} className="grid gap-4">
    <Booking v={value?.booking} say={say} locale={locale} typed={typed} />
    <Shop v={value?.shop} say={say} locale={locale} typed={typed} />
    <Button type="submit">{say("save")}</Button>
  </form>;
}
