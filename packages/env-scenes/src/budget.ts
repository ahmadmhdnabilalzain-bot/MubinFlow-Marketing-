// The phone budget: fewer triangles and fewer shapes on a phone, and a
// canvas that never passes PHONE_PIXELS rendered pixels.
import type { Form } from "./types";

export const PHONE_PIXELS = 600_000;
export const PHONE_TRIANGLES = 40_000;

export interface Detail { grid: number; shapes: number; clouds: number }

export const detailFor = (form: Form): Detail => form === "phone"
  ? { grid: 48, shapes: 40, clouds: 3 }
  : { grid: 128, shapes: 160, clouds: 6 };

export function budgetSize(cssWidth: number, cssHeight: number,
  deviceDpr: number, maxDpr = 1.5): { width: number; height: number;
  dpr: number } {
  const fit = Math.sqrt(PHONE_PIXELS / Math.max(1, cssWidth * cssHeight));
  const dpr = Math.max(0.5, Math.min(deviceDpr, maxDpr, fit));
  return { width: Math.max(1, Math.floor(cssWidth * dpr)),
    height: Math.max(1, Math.floor(cssHeight * dpr)), dpr };
}
