// A piece that came back: which version this is, and what the client
// said about the ones before it. The words are the client's own,
// shown as written.
import { getLocale, getTranslations } from "next-intl/server";
import { MessageSquareQuote } from "lucide-react";
import { MARKETING_AS_IT_WAS_LINE } from "@payroll/contract";
import { dateTime, DOT } from
  "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { PostView } from "../../server/data/mine-types";
import { Badge } from "../ui/badge";

export async function Versions({ post }: { post: PostView }) {
  const t = await getTranslations("me.piece");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const back = post.state === "changes-requested";
  if (post.returned.length === 0) return null;
  return <section className="mb-3" data-testid="versions">
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <Badge tone={back ? "warn" : "accent"} data-testid="version">
        {t("version", { n: post.version })}</Badge>
      {post.version > 1 && !back && !post.returned.at(-1)?.asItWas
        ? <Badge tone="accent">{t("isNew")}
      </Badge> : null}
      {back ? <span className="text-sm text-ink-2" data-testid="with-maker">
        {t(post.withMaker ? "withMaker" : "withTeam")}</span> : null}
    </div>
    <ol className="grid gap-2">{post.returned.map((r, i) =>
      <li key={r.at} className="rounded-2xl border border-line bg-wash p-3"
        data-testid="your-comment">
        <p className="flex items-center gap-2 text-xs text-ink-2">
          <MessageSquareQuote size={14} aria-hidden />
          {t("yourComment", { n: i + 1 })}{DOT}{dateTime(locale, r.at)}</p>
        <p dir="auto" className="mt-1 whitespace-pre-line text-sm">
          {r.words}</p>
        {r.asItWas ? <div className="mt-2 border-t border-line pt-2 text-sm"
          data-testid="as-it-was">
          <p className="text-ink-2">{MARKETING_AS_IT_WAS_LINE[locale]}</p>
          {r.asItWas.why ? <p dir="auto" className="whitespace-pre-line">
            {r.asItWas.why}</p> : null}
        </div> : null}
      </li>)}</ol>
  </section>;
}
