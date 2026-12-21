// The React component: a canvas that mounts one shader of the library.
import { useEffect, useRef, type CSSProperties } from "react";
import { marketingMountShader } from "./runtime";
import { marketingShaderById } from "./shaders";

export type MarketingShaderProps = {
  id: string;
  settings?: Record<string, string | number | boolean>;
  className?: string;
  style?: CSSProperties;
  /** What the picture is, for screen readers. */
  label?: string;
};

export function MarketingShader(p: MarketingShaderProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(p.settings ?? {});
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const m = marketingMountShader(el, p.id,
      { settings: JSON.parse(key) as unknown });
    return () => m.dispose();
  }, [p.id, key]);
  return <canvas ref={ref} className={p.className} role="img"
    aria-label={p.label ?? marketingShaderById(p.id).about}
    style={{ width: "100%", height: "100%", display: "block",
      ...p.style }} />;
}
