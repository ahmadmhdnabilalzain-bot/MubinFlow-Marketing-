// Set-up steps one to three: the business, the papers, the platforms.
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Plug } from "lucide-react";
import {
  saveBusiness, saveFiles, savePlatforms,
} from "../../app/client/actions";
import { BASE_PATH } from "../../lib/base-path";
import { POSTING, SIGNED } from "../../lib/platforms";
import {
  afterPayment, openSignIns,
} from "../../server/paid-connect";
import { requireClientPerson } from "../../server/seat";
import { signInOff } from "../../server/sign-in-off";
import type { SetupView } from "../../server/data/mine-types";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Area, Field, Input, Tick } from "./form";
import { FilmUpload } from "./film-upload";
import { WordGuard }
  from "./word-guard";

export async function Business({ v }: { v: SetupView }) {
  const t = await getTranslations("me.setup");
  return <form action={saveBusiness} className="grid gap-4">
    <Field label={t("nameEn")}><Input name="en" required
      defaultValue={v.business.en} autoComplete="organization" /></Field>
    <Field label={t("nameAr")}><Input name="ar" required dir="rtl"
      lang="ar" defaultValue={v.business.ar} /></Field>
    <Field label={t("sector")} hint={t("sectorHint")}><Input name="sector"
      required defaultValue={v.business.sector} /></Field>
    <Field label={t("where")} hint={t("whereHint")}><Input name="where"
      defaultValue={v.business.where} autoComplete="address-level2" />
    </Field>
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">{t("languages")}</legend>
      {(["en", "ar"] as const).map((l) => <Tick key={l} name="languages"
        value={l} label={t(`lang.${l}`)}
        checked={v.business.languages.includes(l)} />)}
    </fieldset>
    <Button type="submit">{t("save")}</Button>
  </form>;
}

export async function Files({ v }: { v: SetupView }) {
  const t = await getTranslations("me.setup");
  const locale = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  const have = (p: string) => v.files.filter((f) => f.purpose === p).length;
  return <><form action={saveFiles} className="grid gap-4">
    <Field label={t("website")}><Input name="website" type="url"
      inputMode="url" defaultValue={v.website}
      placeholder="https://" /></Field>
    {(["licence", "profile", "logo"] as const).map((p) =>
      <Field key={p} label={t(`file.${p}`)} hint={t(`file.${p}Hint`)}>
        <Input name={p} type="file" className="py-2" />
        {have(p) > 0 ? <Badge tone="accent" className="mt-2">
          {t("fileKept", { n: have(p) })}</Badge> : null}
      </Field>)}
    <Field label={t("notes")} hint={t("notesHint")}>
      <WordGuard kind="setupNotes">
        <Area name="notes" defaultValue={v.notes} />
      </WordGuard></Field>
    <p className="text-xs text-ink-2">{t("fileTypes")}</p>
    <Button type="submit">{t("save")}</Button>
  </form>
  <section aria-labelledby="film-title" className="mt-6 grid gap-2">
    <h3 id="film-title" className="text-sm font-medium">{t("film.title")}</h3>
    <FilmUpload base={BASE_PATH} locale={locale}
      words={{ choose: t("film.choose"),
      hint: t("film.hint"), sending: t("film.sending"),
      done: t("film.done") }} />
  </section></>;
}

/** The way to the reading-only link of a TikTok advertising account. */
async function AdsAccountLine() {
  const t = await getTranslations("me.adsRead");
  return <p className="text-sm">
    <Link href="/client/connect/tiktok-ads-account"
      data-testid="connect-tiktok-ads-account"
      className="inline-flex min-h-11 items-center gap-2 font-medium">
      <Plug size={14} aria-hidden />{t("link")}</Link>
    <span className="block text-ink-2">{t("line")}</span>
  </p>;
}

export async function Platforms({ v }: { v: SetupView }) {
  const t = await getTranslations("me.setup");
  const url = (p: string) => v.links.find((l) => l.platform === p);
  const foundAny = v.links.some((l) => l.found);
  const done = (p: string) => v.connections.some((c) => c.platform === p
    && c.state === "linked");
  const off = await signInOff([...POSTING, ...SIGNED]);
  // a sign-in is offered where a paid order names it (5dq); addresses
  // are asked now
  const open = await openSignIns(await requireClientPerson());
  const shut = [...POSTING, ...SIGNED, "tiktok-ads"].some((p) => !open(p));
  return <form action={savePlatforms} className="grid gap-3">
    {foundAny ? <p className={
      "rounded-2xl bg-warn-wash p-3 text-sm text-warn"
    }>{t("foundLead")}</p> : null}
    {POSTING.map((p) => {
      const l = url(p);
      return <div key={p} className="rounded-2xl border border-line p-3">
        <Tick name="platform" value={p} label={t(`platform.${p}`)}
          checked={l !== undefined}
          {...(l?.found ? { note: t("foundOnSite") } : {})} />
        <div className="mt-2 grid gap-2">
          <Input name={`url-${p}`} type="url" inputMode="url"
            defaultValue={l?.url ?? ""} placeholder={t("addressHint")}
            aria-label={t("address", { p: t(`platform.${p}`) })} />
          {open(p) ? <Link href={`/client/connect/${p}`}
            data-testid={`connect-${p}`}
            className={"inline-flex min-h-11 items-center gap-2 "
              + "justify-self-start rounded-xl border border-line px-4 "
              + "text-sm font-medium"}>
            <Plug size={14} aria-hidden />
            {done(p) ? t("connected") : t("connect")}
            {done(p) ? <Badge tone="accent">{t("linkedBadge")}</Badge>
              : off.has(p) ? <Badge>{t("soon")}</Badge> : null}</Link>
            : null}
        </div>
      </div>;
    })}
    {shut ? <p role="status" data-testid="after-payment"
      className="text-sm text-ink-2 empty:hidden">
      {afterPayment(await getLocale())}</p>
      : null}
    {SIGNED.filter(open).map((p) => <Link key={p} href={`/client/connect/${p}`}
      data-testid={`connect-${p}`} className={"inline-flex min-h-11 "
        + "items-center gap-2 text-sm font-medium"}>
      <Plug size={14} aria-hidden />{t(`platform.${p}`)}
      {done(p) ? <Badge tone="accent">{t("linkedBadge")}</Badge>
        : off.has(p) ? <Badge>{t("soon")}</Badge> : null}</Link>)}
    {open("tiktok-ads") ? <AdsAccountLine /> : null}
    <p className="text-xs text-ink-2">{t("platformsNote")}</p>
    <Button type="submit">{t("save")}</Button>
  </form>;
}
