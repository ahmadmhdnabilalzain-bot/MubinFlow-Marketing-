"use server";
// The two buttons under a change set (LEDGER 4ry, 4sy): approve it, or
// send comments for the one free revision. Each goes through the search
// order's own rule (`recordSearchAct`); the answer comes back as a note
// in the address, in the person's language.
import { redirect } from "next/navigation";
import { withoutBase } from "../../lib/base-path";
import { actSearch } from "../../server/search-client";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function back(id: string, ok: boolean, code?: string): never {
  const u = new URL("/client/messages", "http://x");
  u.searchParams.set("piece", `search/${id}`);
  if (ok) u.searchParams.set("r", "ok");
  else u.searchParams.set("e", code ?? "other");
  redirect(withoutBase(u.pathname) + u.search);
}

const CODES: Record<string, string> = {
  "nothing waits for approval": "not-asked", "nothing waits for you":
    "not-asked", "no such order": "not-found" };

const failure = (message: string) => message.startsWith(
  "This piece") || /free revision|further change/i.test(message)
  ? "revision-used" : (CODES[message] ?? "other");

export async function approveSearch(f: FormData) {
  const id = text(f, "order");
  const r = await actSearch(id, { kind: "approve" });
  back(id, r.ok, r.ok ? undefined : failure(r.message));
}

export async function commentSearch(f: FormData) {
  const id = text(f, "order");
  const words = text(f, "comment").slice(0, 1500);
  if (!words) back(id, false, "bad-input");
  const r = await actSearch(id, { kind: "comment", text: words });
  back(id, r.ok, r.ok ? undefined : failure(r.message));
}
