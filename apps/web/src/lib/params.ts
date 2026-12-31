// What a page accepts in its address. Anything else is a page that
// does not exist: 404, never an error.
import { notFound } from "next/navigation";

function decode(raw: string): string {
  try { return decodeURIComponent(raw); } catch { return notFound(); }
}

const ID = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/;

export function idParam(raw: string): string {
  const v = decode(raw);
  return ID.test(v) ? v : notFound();
}
