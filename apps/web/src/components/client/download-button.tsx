// The one button that hands a client their delivered files.
import { getTranslations } from "next-intl/server";
import { Download } from "lucide-react";
import { withBase } from "../../lib/base-path";
import { Button } from "../ui/button";

export async function DownloadButton({ href }: { href: string }) {
  const t = await getTranslations("me.messages");
  return <Button asChild className="w-full leading-relaxed">
    <a data-testid="order-download" href={withBase(href)}>
      <Download size={18} aria-hidden />{t("download")}</a>
  </Button>;
}
