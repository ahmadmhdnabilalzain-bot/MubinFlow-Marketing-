import { useEffect, useRef, useState, type RefObject } from "react";

/** True once the visitor asks for reduced motion. Server: false. */
export function useMarketingReducedMotion(): boolean {
  const [reduced, set] = useState(false);
  useEffect(() => {
    const q = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!q) return undefined;
    set(q.matches);
    const on = () => set(q.matches);
    // an older browser gives the setting once but cannot be listened to
    q.addEventListener?.("change", on);
    return () => q.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

/** True after the element has scrolled into view once. */
export function useMarketingSeen<T extends Element>():
  [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [seen, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { set(true); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}
