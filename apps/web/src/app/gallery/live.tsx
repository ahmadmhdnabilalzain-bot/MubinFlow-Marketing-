"use client";
import * as React from "react";
import { Button, Dialog, Tabs, ToastProvider, useToast, Textarea, Field }
  from "../../components/app";
import type { GalleryCopy } from "./copy";
import { Section } from "./section";

function ToastDemo({ c }: { c: GalleryCopy }) {
  const { push } = useToast();
  return <Button variant="secondary" onClick={() => push({
    title: c.toastTitle, body: c.toastBody, tone: "ok",
    action: { label: c.undo, onClick: () => {} } })}>{c.showToast}</Button>;
}

function DialogDemo({ c }: { c: GalleryCopy }) {
  const [open, setOpen] = React.useState(false);
  return <>
    <Button onClick={() => setOpen(true)}>{c.openDialog}</Button>
    <Dialog open={open} onClose={() => setOpen(false)}
      title={c.dialogTitle} description={c.dialogBody}
      closeLabel={c.dialogClose} footer={<>
        <Button variant="quiet" onClick={() => setOpen(false)}>
          {c.dialogCancel}</Button>
        <Button onClick={() => setOpen(false)}>{c.dialogSend}</Button>
      </>}>
      <Field id="dlg-note" label={c.story}>
        <Textarea placeholder={c.storyPh} />
      </Field>
    </Dialog>
  </>;
}

/** The interactive parts: tabs, dialog and notice. */
export function Live({ c }: { c: GalleryCopy }) {
  const p = (t: string) => <p className="app-t-body">{t}</p>;
  return <ToastProvider dismissLabel={c.dismiss}>
    <Section id="g-tabs" title={c.tabs}>
      <Tabs label={c.tabsLabel} items={[
        { id: "a", label: c.tabA, panel: p(c.panelA) },
        { id: "b", label: c.tabB, panel: p(c.panelB) },
        { id: "c", label: c.tabC, panel: p(c.panelC) }]} />
    </Section>
    <Section id="g-overlays" title={c.overlays}>
      <div className="flex flex-wrap gap-3">
        <DialogDemo c={c} /><ToastDemo c={c} />
      </div>
    </Section>
  </ToastProvider>;
}
