// What a post asks for, read from the product's own record: the kind
// of Business Profile item (a post of a topic, or a gallery item), its
// words, its file and its platform fields (`platformFields.other`,
// scalars only). Each field is checked here; one that fails refuses
// the whole post before any call is made.
import type { MarketingPost } from "@payroll/contract";
import { marketingRefuse } from "@payroll/marketing/marketing";
import type { Code } from "./call";

type O = Record<string, string | number | boolean>;
export type Refusal = { ok: false; code: Code; message: string };
const no = (code: Code, message: string): Refusal =>
  ({ ...marketingRefuse(code, message) as Refusal });
const bad = (m: string) => no("invalid-input", m);

const ACTIONS = ["BOOK", "ORDER", "SHOP", "LEARN_MORE", "SIGN_UP", "CALL"];
const CATEGORIES = ["COVER", "PROFILE", "EXTERIOR", "INTERIOR", "PRODUCT",
  "AT_WORK", "FOOD_AND_DRINK", "MENU", "COMMON_AREA", "ROOMS", "TEAMS",
  "ADDITIONAL"];
const URL_OK = /^https:\/\/[^\s"<>]{1,1990}$/;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^(\d{2}):(\d{2})$/;

export type Plan =
  | { ok: true; as: "post"; topic: "STANDARD" | "EVENT" | "OFFER";
    fields: Record<string, unknown>; file?: string }
  | { ok: true; as: "gallery"; category: string; file: string;
    format: "PHOTO" | "VIDEO"; words?: string };

/** A date and time, read strictly; the day must exist. */
function when(o: O, d: string, t: string, label: string) {
  const dm = DATE.exec(String(o[d] ?? "")), tm = TIME.exec(String(o[t]
    ?? ""));
  const hh = Number(tm?.[2] ? tm[1] : NaN), mm = Number(tm?.[2]);
  const [y, m, dd] = [Number(dm?.[1]), Number(dm?.[2]), Number(dm?.[3])];
  const ok = dm && tm && hh <= 23 && mm <= 59 && new Date(Date.UTC(y, m - 1,
    dd)).getUTCDate() === dd && m >= 1 && m <= 12;
  if (!ok) return `${label}: ${d} (YYYY-MM-DD) and ${t} (HH:MM), a real `
    + "day and time";
  return { date: { year: y, month: m, day: dd }, time: { hours: hh,
    minutes: mm, seconds: 0, nanos: 0 } };
}

function eventOf(o: O) {
  const title = String(o.eventTitle ?? "");
  // 200 is this connector's own bound; no page states a limit.
  if (!title || title.length > 200) return "eventTitle: 1 to 200 characters";
  const a = when(o, "startDate", "startTime", "event start");
  const b = when(o, "endDate", "endTime", "event end");
  if (typeof a === "string") return a;
  if (typeof b === "string") return b;
  return { title, schedule: { startDate: a.date, startTime: a.time,
    endDate: b.date, endTime: b.time } };
}

function ctaOf(o: O) {
  if (o.ctaType === undefined) return undefined;
  const t = String(o.ctaType);
  if (!ACTIONS.includes(t)) return `ctaType: one of ${ACTIONS.join(", ")}`;
  if (t === "CALL") return o.ctaUrl === undefined ? { actionType: t }
    : "ctaUrl: left out for CALL";
  return URL_OK.test(String(o.ctaUrl ?? "")) ? { actionType: t,
    url: String(o.ctaUrl) } : "ctaUrl: an https address";
}

/** The bounds here are this connector's own: no page states them. */
function offerOf(o: O) {
  const r = o.redeemUrl, c = o.couponCode, t = o.terms;
  if ((r !== undefined && !URL_OK.test(String(r)))
    || (c !== undefined && String(c).length > 100)
    || (t !== undefined && String(t).length > 5000)) return "offer fields";
  return { ...(c ? { couponCode: String(c) } : {}), ...(r ? {
    redeemOnlineUrl: String(r) } : {}), ...(t ? { termsConditions:
    String(t) } : {}) };
}

/** The topic fields of a post, or why they are refused. */
function topicOf(o: O, topic: string, fields: Record<string, unknown>) {
  const cta = ctaOf(o);
  if (typeof cta === "string") return cta;
  if (topic === "OFFER" && cta) return "ctaType: Google ignores a call "
    + "to action on an offer";
  if (cta) fields.callToAction = cta;
  if (topic === "STANDARD") return undefined;
  const ev = eventOf(o);
  if (typeof ev === "string") return ev;
  fields.event = ev;
  if (topic === "OFFER") {
    const of = offerOf(o);
    if (typeof of === "string") return of;
    fields.offer = of;
  }
  return undefined;
}

/** A post's plan, or the refusal. */
export function planOf(post: MarketingPost): Plan | Refusal {
  const o = (post.platformFields.other ?? {}) as O;
  const kind = post.kind, files = post.media;
  const target = String(o.target ?? (kind === "short-video" ? "gallery"
    : "post"));
  if (!["text", "image", "short-video"].includes(kind)) {
    return no("operation-not-offered", `${kind}: Business Profile takes `
      + "text and image posts and gallery photos and films");
  }
  if (!["post", "gallery"].includes(target)) return bad("target");
  if (files.length > 1) return no("operation-not-offered", "one file for "
    + "each item: the pages show no several-picture post");
  if (target === "gallery") return galleryOf(post, o);
  if (kind === "short-video") return no("operation-not-offered", "a post "
    + "takes a photo only: the pages give sourceUrl as its only media "
    + "field; a film goes to the gallery (target gallery)");
  if ((kind === "image") !== (files.length === 1)) return bad("an image "
    + "post holds one file and a text post none");
  const topic = String(o.topic ?? "standard").toUpperCase();
  if (!["STANDARD", "EVENT", "OFFER"].includes(topic)) return bad("topic: "
    + "standard, event or offer");
  const fields: Record<string, unknown> = {};
  if (typeof o.languageCode === "string") {
    if (!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(o.languageCode)) {
      return bad("languageCode");
    }
    fields.languageCode = o.languageCode;
  }
  const why = topicOf(o, topic, fields);
  return why ? bad(why) : { ok: true, as: "post",
    topic: topic as "STANDARD", fields, ...(files[0]
      ? { file: files[0] } : {}) };
}

function galleryOf(post: MarketingPost, o: O): Plan | Refusal {
  const category = String(o.category ?? "ADDITIONAL").toUpperCase();
  const file = post.media[0];
  if (!file) return bad("a gallery item holds one file");
  if (!CATEGORIES.includes(category)) return bad("category");
  if (post.words && category === "COVER") return bad("a cover photo "
    + "takes no description");
  const format = post.kind === "short-video" ? "VIDEO" : "PHOTO";
  return { ok: true, as: "gallery", category, file, format,
    ...(post.words ? { words: post.words } : {}) };
}
