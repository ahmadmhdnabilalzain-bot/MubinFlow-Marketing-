"use client";
// A form whose answers may buy or close: Enter presses nothing, whatever
// field has the focus. Only a button that is pressed submits it.
import type { ComponentProps, KeyboardEvent } from "react";

const hold = (e: KeyboardEvent<HTMLFormElement>) => {
  if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault();
  }
};

export function NoEnterForm(p: ComponentProps<"form">) {
  return <form {...p} onKeyDown={hold} />;
}
