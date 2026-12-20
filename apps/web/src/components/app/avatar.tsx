import { cn } from "../../lib/cn";

const TINTS = ["bg-app-info-wash text-app-info",
  "bg-app-ok-wash text-app-ok", "bg-app-warn-wash text-app-warn",
  "bg-app-mark-wash text-app-mark-ink", "bg-app-sunken text-app-text-2"];
const SIZES = { sm: "size-8 text-[0.75rem]", md: "size-10 text-[0.9375rem]",
  lg: "size-14 text-xl" };

/** The first letters of a name; works for Arabic and Latin names. */
export function initials(name: string): string {
  const w = name.trim().split(/\s+/).filter(Boolean);
  const first = w[0];
  const last = w[w.length - 1];
  if (!first || !last) return "";
  const pick = (s: string) => Array.from(s)[0] ?? "";
  // Arabic letters join: one letter only, so they never run together.
  if (/[\u0600-\u06ff]/.test(first)) return pick(first);
  return (pick(first) + (w.length > 1 ? pick(last) : "")).toLocaleUpperCase();
}

function tintOf(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
  return TINTS[h % TINTS.length] ?? TINTS[0]!;
}

export function Avatar({ name, src, size = "md", className }: {
  name: string; src?: string; size?: keyof typeof SIZES;
  className?: string }) {
  return <span role="img" aria-label={name} className={cn(
    "inline-grid shrink-0 place-items-center overflow-hidden rounded-full "
    + "font-semibold shadow-app-ring", SIZES[size], tintOf(name),
    className)}>
    {src ? <img src={src} alt="" width={64} height={64}
      className="size-full object-cover" />
      : <span aria-hidden dir="auto">{initials(name)}</span>}
  </span>;
}
