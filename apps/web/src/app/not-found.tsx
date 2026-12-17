import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Compass } from "lucide-react";
import { Empty } from "../components/states/empty";

export default async function NotFound() {
  const t = await getTranslations("states.missing");
  return <main className="mx-auto max-w-md px-4 py-24">
    <Empty Icon={Compass} title={t("title")} lead={t("lead")}>
      <Link href="/" className={
        "inline-flex min-h-11 items-center rounded-xl bg-accent px-4 "
        + "text-sm font-medium text-accent-ink"
      }>{t("home")}</Link></Empty></main>;
}
