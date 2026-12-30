"use server";
// The support form's act (LEDGER 4rm): signed in or not. The answer
// comes back as a note in the address, like the client's other forms.
import { heard } from "../../server/heard";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { fileSupport } from "../../server/data/support";
import { allow } from "../../server/api-tokens";
import { currentSeat } from "../../server/seat";
import { clientIp } from "../../server/rate-limit";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const MIN = 60_000;

export type Sent = { error: string | null;
  values: Record<string, string> };

/** Files one entry; a sent one ends on the page with `r=ok`, a refused
 * one comes back with its code and what was written. */
export async function sendSupport(_: Sent, f: FormData): Promise<Sent> {
  const seat = await currentSeat();
  const ip = clientIp(await headers());
  const lang = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  const values = { topic: text(f, "topic"), email: text(f, "email"),
    order: text(f, "order"), message: text(f, "message") };
  if (!allow(`support:${seat?.signer.userId ?? ip}`, 5, 10 * MIN)) {
    return { error: "too-many", values };
  }
  await heard(seat?.client, "support", values.message);
  const r = values.message === ""
    ? { ok: false as const, code: "bad-input" }
    : await fileSupport(seat?.client ? seat : null, seat?.client ?? null,
      { ...values, lang, visitor: ip });
  if (r.ok) redirect("/support?r=ok");
  return { error: r.code, values };
}
