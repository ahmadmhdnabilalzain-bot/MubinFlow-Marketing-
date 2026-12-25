// A phone number as a link: international, no spaces.
import { KitRefused } from "./types";

export const telUri = (p: string): string => {
  const d = p.replace(/[\s().-]/g, "");
  if (!/^\+\d{7,15}$/.test(d)) {
    throw new KitRefused([`phone "${p}" is not international (+971 ...)`]);
  }
  return `tel:${d}`;
};
