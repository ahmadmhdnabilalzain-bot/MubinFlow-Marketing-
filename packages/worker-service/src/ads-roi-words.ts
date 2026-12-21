// The sentences of the sales and enquiries block of the month's ads
// report, in both languages (LEDGER 4un, 4ro). Every sentence is a line
// of the `ads-roi` group of the client Arabic store (org/client-arabic/):
// the Arabic is shown once the group has its gate record (4me); until
// then the client reads the English. Counts are written in Latin digits.
import { marketingClientLine } from "@payroll/contract";
import type { Words } from "./ads-order-texts";
import { SHARE_FROM, type RoiBlock } from "./ads-roi";
import { platformName } from "./platform-names";

type Block = Omit<RoiBlock, "words">;
type Vars = Readonly<Record<string, string | number>>;
const say = (key: string, vars: Vars = {}): Words =>
  marketingClientLine(`ads-roi.${key}`, vars);

const n = (v: number) => String(Math.round(v)).replace(
  /\B(?=(\d{3})+(?!\d))/g, ",");
const both = (f: (l: "en" | "ar") => string): Words =>
  ({ en: f("en"), ar: f("ar") });

const place = (p: string, l: "en" | "ar") =>
  (platformName(p) ?? say("placeOther"))[l];

const count = (k: number, one: string, many: string, l: "en" | "ar") =>
  say(k === 1 ? one : many, { n: n(k) })[l];

function recorded(b: Block, l: "en" | "ar"): string {
  const bits: string[] = [];
  if (b.purchases) bits.push(count(b.purchases, "purchaseOne",
    "purchaseMany", l));
  if (b.enquiries) bits.push(count(b.enquiries, "enquiryOne",
    "enquiryMany", l));
  const dates = say("datesBetween", { from: b.from, to: b.to })[l];
  const head = bits.length === 1
    ? say("recordedOne", { a: bits[0]!, dates })[l]
    : say("recordedTwo", { a: bits[0]!, b: bits[1]!, dates })[l];
  const value = b.valueAed === null ? ""
    : ` ${say("valueLine", { value: n(b.valueAed) })[l]}`;
  const other = b.otherCurrency === 0 ? ""
    : ` ${say("otherCurrency", { count: n(b.otherCurrency) })[l]}`;
  return ` ${head}${value}${other}`;
}

function sources(b: Block, l: "en" | "ar"): string {
  const vars = { shown: n(b.platformResults),
    counted: n(b.purchases + b.enquiries) };
  return ` ${say(b.platformResults === 1 ? "sourcesOne" : "sourcesMany",
    vars)[l]}`;
}

function shareWords(b: Block, l: "en" | "ar"): string {
  if (b.paths < SHARE_FROM) return ` ${say("shareFew")[l]}`;
  const list = b.share.map((s, i) => say(i < b.share.length - 1
    ? "shareMore" : "shareLast", { place: place(s.place, l), low: s.low,
    high: s.high })[l]).join(" ");
  return ` ${say("shareList", { list })[l]}`;
}

/** The sentences, from the common results wording, in both languages. */
export function roiWords(b: Block): Words {
  return both((l) => {
    if (b.state === "none") return ` ${say("none",
      { from: b.recordFrom })[l]}`;
    const few = b.state === "few" ? ` ${say("fewResults")[l]}` : "";
    const left = b.left === 0 ? ""
      : ` ${say(b.left === 1 ? "leftOne" : "leftMany",
        { n: n(b.left) })[l]}`;
    return recorded(b, l) + sources(b, l) + shareWords(b, l) + few
      + ` ${say("cannotSay")[l]}` + left;
  });
}
