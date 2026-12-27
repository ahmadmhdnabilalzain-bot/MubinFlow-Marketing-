// A piece as it will appear: in the shape and frame of the platform
// it is for, with its caption and its hour. A picture, a carousel
// (swipe) or a film. The words are shown as written, in their own
// language (`dir="auto"`); only the labels are ours.
import { withBase } from "../../lib/base-path";
import { getLocale, getTranslations } from "next-intl/server";
import { frameFor } from "../../client/frames";
import { dateTime } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { PostView } from "../../server/data/mine-types";
import { cn } from "../../lib/cn";

const FILM = /\.(mp4|webm)$/i;
const url = (client: string, ref: string) => withBase(
  `/api/file/${encodeURIComponent(client)}/${ref.split("/")
    .map(encodeURIComponent).join("/")}`);

export async function PieceFrame({ post, client }:
  { post: PostView; client: string }) {
  const t = await getTranslations("me.piece");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const shape = frameFor(post.platform, post.kind);
  const tall = shape.ratio < 1;
  const carousel = post.kind === "carousel" && post.media.length > 1;
  const wide = tall ? "max-w-[300px]" : "max-w-[480px]";
  const style = { aspectRatio: String(shape.ratio) };
  const one = (ref: string, n: number) => FILM.test(ref)
    ? <video key={ref} controls playsInline preload="metadata"
      src={url(client, ref)} style={style} aria-label={t("film")}
      className="w-full bg-ink object-cover" />
    // eslint-disable-next-line @next/next/no-img-element
    : <img key={ref} src={url(client, ref)} style={style}
      width={1080} height={Math.round(1080 / shape.ratio)}
      alt={t("picture", { n: n + 1 })}
      className="w-full shrink-0 snap-center bg-wash object-cover" />;
  return <figure className={cn("mx-auto w-full overflow-hidden "
    + "rounded-[28px] border border-line bg-card shadow-sm", wide)}>
    <figcaption className={
      "flex items-center justify-between gap-2 px-4 py-3 text-xs"
    }>
      <span className="font-semibold">{t(`platform.${post.platform}`)}
      </span>
      {post.noDate
        ? <span className="text-ink-2" lang="en" dir="ltr">
          {post.noDate}</span>
        : <time dateTime={post.dueAt} className="text-ink-2">
          {dateTime(locale, post.dueAt)}</time>}
    </figcaption>
    {post.media.length === 0 ? <div className={
      "grid min-h-40 place-items-center bg-wash p-6 text-center "
      + "text-ink-3"
    }>{t("noMedia")}</div> : carousel
      ? <div className="flex snap-x snap-mandatory overflow-x-auto"
        role="group" aria-label={t("carousel", { n: post.media.length })}>
        {post.media.map(one)}</div>
      : one(post.media[0]!, 0)}
    {carousel ? <p className="py-1 text-center text-xs text-ink-3">
      {t("swipe", { n: post.media.length })}</p> : null}
    {post.words ? <p dir="auto" className={
      "whitespace-pre-line px-4 py-3 text-sm"
    }>{post.words}</p> : null}
  </figure>;
}
