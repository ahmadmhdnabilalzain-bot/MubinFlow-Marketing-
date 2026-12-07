// What a page accepts in its address. Anything else is a page that
// does not exist: 404, never an error.
import { notFound } from "next/navigation";

const CLIENT = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;
const ARTIFACT = /^[a-z0-9][a-z0-9-]{0,79}$/;
const VERSION = /^[1-9][0-9]{0,5}$/;

function decode(raw: string): string {
  try { return decodeURIComponent(raw); } catch { return notFound(); }
}

export function clientParam(raw: string): string {
  const v = decode(raw);
  return CLIENT.test(v) ? v : notFound();
}

export function artifactParam(raw: string): string {
  const v = decode(raw);
  return ARTIFACT.test(v) ? v : notFound();
}

export function versionParam(raw: string): number {
  return VERSION.test(raw) ? Number(raw) : notFound();
}

const ID = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/;

export function idParam(raw: string): string {
  const v = decode(raw);
  return ID.test(v) ? v : notFound();
}
