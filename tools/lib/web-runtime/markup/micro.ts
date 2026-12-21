// The ui-micro controls on a page (R2B). Each is filled from the
// client's own fallback markup (see fill.ts), drawn by the package's
// React control, and the fallback is kept hidden underneath: if the
// control cannot be drawn the fallback stays shown. Reduced motion and
// right to left come from the package's own CSS and the block's lang.
import { createElement as h, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Accordion, Breadcrumb, Checkbox, Input, MICRO_CSS, Modal,
  Pagination, Range, Selector, Stepper, Switch, Tooltip }
  from "@pk/ui-micro";
import { fillOf } from "./fill";
import { styleOnce, swapIn } from "./swap";
import type { Adapter } from "../core";

type Part = (p: Record<string, any>) => ReactNode;

/** Draws `part` beside the fallback; hides the fallback once drawn. */
function put(id: string, part: Part): Adapter {
  return (host, p) => {
    const f = fillOf(id, host.innerHTML);
    if (!f.ok) throw new Error(f.why);
    styleOnce("micro", MICRO_CSS);
    const lang = p["lang"] === "ar" ? "ar" : "en";
    const tune = { ...f.props["tune"], ...p["tune"] };
    swapIn(host, lang, (box) => flushSync(() => createRoot(box).render(
      part({ ...f.props, lang, tune }))));
  };
}

const plain = (C: any): Part => (p) => h(C, p);

function ModalBlock(p: Record<string, any>): ReactNode {
  const [open, set] = useState(false);
  return h("div", null,
    h("button", { type: "button", className: "mu mu-btn",
      "data-primary": true, onClick: () => set(true) }, p["open"]),
    h(Modal, { lang: p["lang"], tune: p["tune"], open, title: p["title"],
      confirm: p["confirm"], onClose: () => set(false) }, p["body"]));
}

export const microSwitch = put("ui-micro-switch", plain(Switch));
export const microCheckbox = put("ui-micro-checkbox", plain(Checkbox));
export const microRange = put("ui-micro-range", plain(Range));
export const microStepper = put("ui-micro-stepper", plain(Stepper));
export const microInput = put("ui-micro-input", plain(Input));
export const microSelector = put("ui-micro-selector", plain(Selector));
export const microTooltip = put("ui-micro-tooltip", plain(Tooltip));
export const microPagination = put("ui-micro-pagination",
  plain(Pagination));
export const microBreadcrumb = put("ui-micro-breadcrumb",
  plain(Breadcrumb));
export const microAccordion = put("ui-micro-accordion", plain(Accordion));
export const microModal = put("ui-micro-modal", (p) => h(ModalBlock, p));
