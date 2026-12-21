// The registry: one entry per control, with its tuning schema and a
// sample in each language (UAE copy) that the gallery and tests use.
import { useState, type ReactNode } from "react";
import type { MicroLang } from "./strings";
import { BI } from "./shared";
import { CITIES, CRUMBS, FAQ, pick, TEXT } from "./specs-demo";
import type { Bi, Tune, TuneSchema } from "./tune";
import { Accordion, ACCORDION_SCHEMA, Modal, MODAL_SCHEMA }
  from "./components/panels";
import { Breadcrumb, BREADCRUMB_SCHEMA, Pagination, PAGINATION_SCHEMA }
  from "./components/nav";
import { Input, INPUT_SCHEMA, Selector, SELECTOR_SCHEMA, Tooltip,
  TOOLTIP_SCHEMA } from "./components/fields";
import { Range, RANGE_SCHEMA, Stepper, STEPPER_SCHEMA }
  from "./components/values";
import { Checkbox, CHECKBOX_SCHEMA, Switch, SWITCH_SCHEMA }
  from "./components/toggles";

export type SampleProps = { lang: MicroLang; tune: Partial<Tune> };
export type MicroSpec = { id: string; title: Bi; schema: TuneSchema;
  Sample: (p: SampleProps) => ReactNode };


function ModalSample(p: SampleProps): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="mu mu-btn" data-primary
        onClick={() => setOpen(true)}>{pick(p.lang, TEXT.modalOpen)}
      </button>
      <Modal lang={p.lang} tune={p.tune} open={open}
        title={pick(p.lang, TEXT.modal)} onClose={() => setOpen(false)}>
        {pick(p.lang, TEXT.modalBody)}</Modal>
    </>
  );
}

export const MICRO_SPECS: readonly MicroSpec[] = [
  { id: "switch", title: BI("micro.switch"),
    schema: SWITCH_SCHEMA, Sample: (p) => <Switch lang={p.lang}
      tune={p.tune} label={pick(p.lang, TEXT.alerts)} /> },
  { id: "checkbox", title: BI("micro.checkbox"),
    schema: CHECKBOX_SCHEMA, Sample: (p) => <Checkbox lang={p.lang}
      tune={p.tune} label={pick(p.lang, TEXT.terms)} /> },
  { id: "range", title: BI("micro.range"),
    schema: RANGE_SCHEMA, Sample: (p) => <Range lang={p.lang}
      tune={p.tune} defaultValue={40} label={pick(p.lang, TEXT.budget)} /> },
  { id: "stepper", title: BI("micro.stepper"),
    schema: STEPPER_SCHEMA, Sample: (p) => <Stepper lang={p.lang}
      tune={p.tune} defaultValue={2} label={pick(p.lang, TEXT.guests)} /> },
  { id: "tooltip", title: BI("micro.tooltip"),
    schema: TOOLTIP_SCHEMA, Sample: (p) => <div style={{ paddingBlock:
      "64px", textAlign: "center" }}><Tooltip lang={p.lang} tune={p.tune}
      trigger={pick(p.lang, TEXT.tipBtn)} tip={pick(p.lang, TEXT.tip)} />
      </div> },
  { id: "input", title: BI("micro.input"),
    schema: INPUT_SCHEMA, Sample: (p) => <Input lang={p.lang} ltr
      tune={p.tune} type="tel" defaultValue="+971 50 123 4567"
      label={pick(p.lang, TEXT.phone)}
      hint={pick(p.lang, TEXT.phoneHint)} /> },
  { id: "selector", title: BI("micro.selector"),
    schema: SELECTOR_SCHEMA, Sample: (p) => <Selector lang={p.lang}
      tune={p.tune} label={pick(p.lang, TEXT.emirate)}
      options={CITIES(p.lang)} /> },
  { id: "pagination", title: BI("micro.pagination"),
    schema: PAGINATION_SCHEMA, Sample: (p) => <Pagination lang={p.lang}
      tune={p.tune} total={12} defaultPage={5} /> },
  { id: "breadcrumb", title: BI("micro.breadcrumb"),
    schema: BREADCRUMB_SCHEMA, Sample: (p) => <Breadcrumb lang={p.lang}
      tune={p.tune} items={CRUMBS(p.lang).map((label) => ({ label }))} /> },
  { id: "accordion", title: BI("micro.accordion"),
    schema: ACCORDION_SCHEMA, Sample: (p) => <Accordion lang={p.lang}
      tune={p.tune} items={FAQ(p.lang)} /> },
  { id: "modal", title: BI("micro.modal"),
    schema: MODAL_SCHEMA, Sample: (p) => <ModalSample {...p} /> },
];
