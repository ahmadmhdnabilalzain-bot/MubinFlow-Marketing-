"use client";
// Copies one value the client types elsewhere. The value stays on the
// page: where the browser refuses the clipboard, it is selected by hand.
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "../app/button";

export type CopyLabels = { copy: string; copied: string; failed: string };

export function CopyButton({ value, what, labels }:
  { value: string; what: string; labels: CopyLabels }) {
  const [state, setState] = useState<"copy" | "copied" | "failed">("copy");
  const press = () => navigator.clipboard.writeText(value)
    .then(() => setState("copied"), () => setState("failed"));
  return <Button type="button" variant="secondary" size="sm"
    onClick={press} aria-label={`${labels.copy}: ${what}`}
    className="shrink-0">
    {state === "copied" ? <Check size={15} aria-hidden />
      : <Copy size={15} aria-hidden />}
    <span role="status">{labels[state]}</span></Button>;
}
