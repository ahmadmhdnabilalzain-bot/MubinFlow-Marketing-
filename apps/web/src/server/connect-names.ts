// Which account the client's typed address names, for the platforms
// whose sign-in must be told before the client is sent to them.

/** The path segments of a typed address, or the bare word typed. */
function parts(typed: string) {
  const web = /:\/\/|^(www\.)?[a-z0-9-]+\.[a-z]{2,}\//i.test(typed);
  let path = typed;
  try { path = new URL(typed).pathname; } catch { /* no scheme */ }
  const list = path.split("/").filter((s) => s !== "").map((s) => {
    try { return decodeURIComponent(s); } catch { return s; }
  });
  return { web, list };
}
const word = (v: string | undefined) => v && v.length <= 100
  && !/[\s/]/.test(v) ? v : undefined;

/** TikTok writes a handle with "@"; a short link names nobody. */
export function tiktokHandle(typed: string): string | undefined {
  const { web, list } = parts(typed.trim());
  const at = list.find((s) => s.startsWith("@"));
  if (at) return word(at.slice(1));
  return !web && list.length === 1 ? word(list[0]) : undefined;
}

/** A LinkedIn company or showcase page: its name or number. */
export function linkedinPage(typed: string): string | undefined {
  const { web, list } = parts(typed.trim());
  const at = list.findIndex((s) => s === "company" || s === "showcase");
  if (at >= 0) return word(list[at + 1]);
  return !web && list.length === 1 ? word(list[0]) : undefined;
}

/** An advertising account is named by its number. */
export const advertiserNumber = (typed: string): string | undefined =>
  /^\d{1,30}$/.test(typed.trim()) ? typed.trim() : undefined;

const NAMED: Record<string, (t: string) => string | undefined> = {
  tiktok: tiktokHandle, linkedin: linkedinPage,
  "tiktok-ads": advertiserNumber };

/** True when the platform needs a name the address does not give. */
export const namesNobody = (platform: string, typed?: string) => {
  const read = NAMED[platform];
  return !!read && !(typed && read(typed));
};
