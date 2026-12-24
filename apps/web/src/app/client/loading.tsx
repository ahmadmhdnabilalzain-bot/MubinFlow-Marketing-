import { getTranslations } from "next-intl/server";
import { PageSkeleton } from "../../components/states/skeleton";
import { RouteSkeleton } from "../../components/client/home-skeleton";

export default async function Loading() {
  const t = await getTranslations("states");
  return <RouteSkeleton label={t("loading")}
    other={<PageSkeleton label={t("loading")} />} />;
}
