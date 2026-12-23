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

const Field = ({ name, label, value, type = "text" }: { name: string;
  label: string; value?: string | number | undefined; type?: string }) =>
  <label className="app-t-label block min-w-0">{label}
    <input className={BOX} dir="auto" name={name} type={type}
      defaultValue={value}
      {...(type === "number" ? { min: 0, step: "any" } : {})} /></label>;

const aedOf = (fils?: number) => fils === undefined ? undefined : fils / 100;

function Booking({ v, say, locale }: { say: Say; locale: Locale;
  v: CommerceSettings["booking"] }) {
  return <Card className="grid gap-3 p-5 sm:grid-cols-2">
    <Field name="serviceEn" label={say("serviceEn")} value={v?.service.en} />
    <Field name="serviceAr" label={say("serviceAr")} value={v?.service.ar} />
    <Field name="minutes" label={say("minutes")} type="number"
      value={v?.durationMin ?? 30} />
    <Field name="closed" label={say("closed")}
      value={v?.closed.join(" ")} />
    <fieldset className="grid min-w-0 gap-2 sm:col-span-2">
      <legend className="app-t-label">{say("days")}</legend>
      {DAY_IDS.map((d) => {
        const day = clientLine(`site-booking.${["sun", "mon", "tue", "wed",
          "thu", "fri", "sat"][Number(d)]}`)[locale];
        return <div key={d} className="grid grid-cols-2 items-end gap-2">
          <span className="col-span-2">{day}</span>
          {["", "b"].map((x, n) => <Fragment key={x}>
            <Field name={`from${d}${x}`} label={say("from")} type="time"
              value={v?.open[d]?.[n]?.from} />
            <Field name={`to${d}${x}`} label={say("to")} type="time"
              value={v?.open[d]?.[n]?.to} />
          </Fragment>)}
        </div>;
      })}
    </fieldset>
  </Card>;
}

function Shop({ v, say, locale }: { say: Say; locale: Locale;
  v: CommerceSettings["shop"] }) {
  return <Card className="grid gap-3 p-5">
    <Field name="seller" label={say("seller")} value={v?.seller} />
    <h3 className="app-t-label">{say("products")}</h3>
    <p className="app-t-small">{say("stockNote")}</p>
    {Array.from({ length: rowsFor(v?.products.length ?? 0) }, (_, i) => {
      const p = v?.products[i];
      return <div key={i} className="grid gap-2 sm:grid-cols-4">
        <input type="hidden" name={`id${i}`} value={p?.id ?? ""} />
        <Field name={`en${i}`} label={say("productEn")} value={p?.name.en} />
        <Field name={`ar${i}`} label={say("productAr")} value={p?.name.ar} />
        <Field name={`price${i}`} label={say("price")} type="number"
          value={aedOf(p?.priceFils)} />
        <Field name={`stock${i}`} label={say("stock")} type="number"
          value={p?.stock} />
      </div>;
    })}
    <fieldset className="grid gap-2 sm:grid-cols-3">
      <legend className="app-t-label">{say("fees")}</legend>
      {EMIRATE_IDS.map((e) => <Field key={e} name={`fee-${e}`}
        label={clientLine(`site-shop.${e}`)[locale]} type="number"
        value={aedOf(v?.delivery[e])} />)}
    </fieldset>
    <Field name="refundEn" label={say("refundEn")} value={v?.returns.en} />
    <Field name="refundAr" label={say("refundAr")} value={v?.returns.ar} />
    <Field name="refundDays" label={say("refundDays")} type="number"
      value={v?.returns.windowDays} />
  </Card>;
}

export function SettingsForm({ value, say, locale }: {
  value: CommerceSettings | undefined; say: Say; locale: Locale }) {
  return <form action={saveCommerce} className="grid gap-4">
    <Booking v={value?.booking} say={say} locale={locale} />
    <Shop v={value?.shop} say={say} locale={locale} />
    <Button type="submit">{say("save")}</Button>
  </form>;
}
