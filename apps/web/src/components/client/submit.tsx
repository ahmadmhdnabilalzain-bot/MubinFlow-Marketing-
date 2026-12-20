"use client";
// The button of a form that posts to a server action: it says "busy"
// while the action runs, and keeps its width, so nothing jumps.
import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "../app/button";

export function Submit({ children, ...p }: ButtonProps) {
  const { pending } = useFormStatus();
  return <Button type="submit" loading={pending} {...p}>
    {children}</Button>;
}
