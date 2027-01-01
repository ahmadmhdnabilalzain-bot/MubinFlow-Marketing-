// An English line on an Arabic page, held until its Arabic passes, is
// set in its own direction: the payment page and the chat (4wa).
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { servedArabic } from "../src/i18n/arabic-gate";
import { withSharedLines } from "../src/i18n/shared-lines";
import { html } from "./home-orders-kit";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
vi.mock("next-intl/server", async () => {
  const msgs = servedArabic(withSharedLines(ar, "ar"),
    withSharedLines(en, "en"));
  const dig = (k: string) => k.split(".").reduce<any>((a, p) => a?.[p],
    msgs);
  return { getLocale: async () => "ar",
    getTranslations: async (ns: string) => Object.assign(
      (k: string, v: Record<string, unknown> = {}) =>
        String(dig(`${ns}.${k}`) ?? `${ns}.${k}`).replace(
          /\{(\w+)[^}]*\}/g, (_m, n: string) => String(v[n] ?? "")),
      { has: (k: string) => typeof dig(`${ns}.${k}`) === "string",
        raw: (k: string) => dig(`${ns}.${k}`) }) };
});
vi.mock("../src/server/seat", async (all) => ({
  ...await all<object>(), requireClientPerson: async () => w.owner }));
vi.mock("../src/server/signup-seat", () => ({
  seatForClient: async () => ({}) }));
vi.mock("../src/server/data/waiting", () => ({
  waitingFor: async () => [] }));
vi.mock("next/navigation", async (all) => ({ ...await all<object>(),
  useRouter: () => ({ refresh: () => undefined }),
  usePathname: () => "/" }));
import Checkout from "../src/app/checkout/[client]/page";
import Chat from "../src/app/client/chat/page";

beforeAll(async () => { w = await jobWorld({ before: true }); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const VOID = /^(input|br|img|meta|link|hr|source|wbr|area|col|path)$/;

/** The texts that read as English and take the page's own direction. */
function unturned(page: string) {
  const open: { tag: string; own: boolean }[] = [];
  const out: string[] = [];
  const bare = page.replace(/<!--.*?-->/gs, "")
    .replace(/<(script|style|svg|option)\b.*?<\/\1>/gs, "");
  for (const [, close, tag, rest, text] of bare.matchAll(
    /<(\/)?([a-z0-9]+)((?:"[^"]*"|[^>"])*)>([^<]*)/gi)) {
    if (close) open.splice(open.map((o) => o.tag).lastIndexOf(tag!));
    else if (!VOID.test(tag!) && !rest!.endsWith("/")) {
      open.push({ tag: tag!, own: tag === "bdi"
        || /\sdir="(auto|ltr)"/.test(rest!) });
    }
    const latin = text!.match(/[A-Za-z]/g)?.length ?? 0;
    const arabic = text!.match(/[\u0600-\u06FF]/g)?.length ?? 0;
    if (latin >= 8 && latin > arabic && !open.some((o) => o.own)) {
      out.push(text!.trim().slice(0, 60));
    }
  }
  return out;
}

describe("English on the Arabic page", () => {
  it("has its own direction on the payment page", async () => {
    const page = await html(await Checkout({
      params: Promise.resolve({ client: CLIENT }),
      searchParams: Promise.resolve({}) }));
    expect(page).toContain("order-waits");
    expect(unturned(page)).toEqual([]);
  });

  it("has its own direction on the chat page", async () => {
    const page = await html(await Chat({
      searchParams: Promise.resolve({ service: "website" }) }));
    expect(page).toContain("service-links");
    expect(unturned(page)).toEqual([]);
  });
});
