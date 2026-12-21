// What each markup block reads from the order's own fallback markup
// (R2B). A control is filled with the client's words: the label, the
// options, the questions all come from the plain HTML under the mount,
// so the page reads the same without script. A block that finds none
// is refused in words (the same text at build time and in the page).
import { all, parse, textOf, type El } from "./html";
import { MORE } from "./fill-more";
import { no, ok, type Fill } from "./fill-base";

export type { Fill };
const num = (s: string | undefined): number | undefined =>
  s !== undefined && s !== "" && Number.isFinite(Number(s))
    ? Number(s) : undefined;
const first = (n: (El | string)[], ...t: string[]) => all(n, ...t)[0];
const need = (what: string, rule: string) =>
  no(`${what} needs ${rule} in its fallback markup`);

const label = (id: string, n: (El | string)[]): Fill | string => {
  const t = textOf(n);
  return t ? t : need(id, "the client's own label text");
};
const fail = (r: Fill | string): r is Fill => typeof r !== "string";

function toggle(id: string, n: (El | string)[]): Fill {
  const l = label(id, n);
  if (fail(l)) return l;
  const on = all(n, "input").some((i) => "checked" in i.attrs);
  return ok({ label: l, defaultChecked: on });
}

function valued(id: string, n: (El | string)[], type: string): Fill {
  const l = label(id, n);
  if (fail(l)) return l;
  const i = all(n, "input").find((x) => x.attrs["type"] === type);
  if (!i) return need(id, `an <input type="${type}">`);
  const tune: Record<string, number> = {};
  for (const k of ["min", "max", "step"]) {
    const v = num(i.attrs[k]);
    if (v !== undefined) tune[k] = v;
  }
  const v = num(i.attrs["value"]);
  return ok({ label: l, tune, ...(v === undefined ? {}
    : { defaultValue: v }) });
}

function field(id: string, n: (El | string)[]): Fill {
  const i = first(n, "input");
  const lab = first(n, "label");
  const l = lab ? textOf(lab.kids) : textOf(n);
  if (!l) return need(id, "a <label> with the client's own words");
  const hint = first(n, "small", "p");
  const type = ["tel", "email"].includes(i?.attrs["type"] ?? "")
    ? i!.attrs["type"] : "text";
  return ok({ label: l, type, ltr: type !== "text",
    ...(hint ? { hint: textOf(hint.kids) } : {}),
    ...(i?.attrs["value"] ? { defaultValue: i.attrs["value"] } : {}) });
}

function selector(id: string, n: (El | string)[]): Fill {
  const opts = all(n, "option").map((o) => ({ label: textOf(o.kids),
    value: o.attrs["value"] ?? textOf(o.kids),
    on: "selected" in o.attrs }));
  const lab = first(n, "label", "legend");
  if (opts.length < 2 || !lab || !textOf(lab.kids)) {
    return need(id, "a <label> and a <select> of at least two <option>s");
  }
  const pick = opts.find((o) => o.on);
  return ok({ label: textOf(lab.kids),
    options: opts.map(({ label: a, value }) => ({ label: a, value })),
    ...(pick ? { defaultValue: pick.value } : {}) });
}

function tooltip(id: string, n: (El | string)[]): Fill {
  const t = first(n, "button", "a", "abbr");
  const tip = first(n, "span", "small", "p")?.kids ?? [];
  const tipText = textOf(tip) || t?.attrs["title"] || "";
  const trigger = t ? textOf(t.kids, new Set(["script", "style"])) : "";
  if (!trigger || !tipText) {
    return need(id, "a <button> (the trigger) and a <span> (the tip)");
  }
  return ok({ trigger, tip: tipText });
}

function pagination(id: string, n: (El | string)[]): Fill {
  const links = all(n, "a", "li", "button").map((e) => ({ e,
    v: num(textOf(e.kids)) })).filter((x) => x.v !== undefined);
  if (!links.length) return need(id, "page numbers as links (1 2 3 ...)");
  const total = Math.max(...links.map((x) => x.v!));
  const cur = links.find((x) => "aria-current" in x.e.attrs);
  return ok({ total, ...(cur ? { defaultPage: cur.v } : {}) });
}

function breadcrumb(id: string, n: (El | string)[]): Fill {
  const items = all(n, "li").map((li) => ({ label: textOf(li.kids),
    href: first(li.kids, "a")?.attrs["href"] })).filter((i) => i.label)
    .map((i) => (i.href ? i : { label: i.label }));
  return items.length < 2 ? need(id, "two or more <li> steps of the path")
    : ok({ items });
}

function accordion(id: string, n: (El | string)[]): Fill {
  const items = all(n, "details").map((d) => ({
    title: textOf(first(d.kids, "summary")?.kids ?? []),
    body: textOf(d.kids.filter((k) => typeof k === "string"
      || k.tag !== "summary")) })).filter((i) => i.title && i.body);
  return items.length ? ok({ items })
    : need(id, "<details><summary>question</summary>answer</details>");
}

function modal(id: string, n: (El | string)[]): Fill {
  const [open, sure] = all(n, "button").map((b) => textOf(b.kids));
  const head = first(n, "h2", "h3", "h4");
  const body = textOf(n.filter((k) => typeof k === "string"
    || !["button", "h2", "h3", "h4"].includes(k.tag)));
  if (!open || !head || !body) {
    return need(id, "a <button> to open, a heading and the text");
  }
  return ok({ open, title: textOf(head.kids), body,
    ...(sure ? { confirm: sure } : {}) });
}

type Read = (id: string, n: (El | string)[],
  given: Record<string, any>) => Fill;
const READERS: Record<string, Read> = {
  "ui-micro-switch": toggle, "ui-micro-checkbox": toggle,
  "ui-micro-range": (i, n) => valued(i, n, "range"),
  "ui-micro-stepper": (i, n) => valued(i, n, "number"),
  "ui-micro-input": field, "ui-micro-selector": selector,
  "ui-micro-tooltip": tooltip, "ui-micro-pagination": pagination,
  "ui-micro-breadcrumb": breadcrumb, "ui-micro-accordion": accordion,
  "ui-micro-modal": modal,
};

/** The client's content for a block, read from its fallback HTML. */
export function fillOf(id: string, inner: string, given: Record<string,
  any> = {}): Fill {
  const read = READERS[id] ?? MORE[id];
  return read ? read(id, parse(inner), given) : ok({});
}
export const FILLED = [...Object.keys(READERS), ...Object.keys(MORE)];
