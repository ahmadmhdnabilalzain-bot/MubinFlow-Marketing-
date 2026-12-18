// A React stage: it mounts the cursor over its children and removes it
// when it unmounts. Without React: marketingMountCursor(element, id).
import { createElement, useEffect, useRef, type CSSProperties,
  type ReactNode } from "react";
import { marketingMountCursor } from "./api";

export type MarketingCursorProps = {
  id: string;
  settings?: unknown;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export function MarketingCursor(p: MarketingCursorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(p.settings ?? null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const m = marketingMountCursor(el, p.id,
      p.settings === undefined ? {} : { settings: p.settings });
    return () => m.stop();
    // The settings travel in `key`, so a new object with the same
    // values does not remount the cursor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id, key]);
  return createElement("div", { ref, className: p.className,
    style: { position: "relative", ...p.style } }, p.children);
}
