"use server";
// The support form's act (LEDGER 4rm): signed in or not. The answer
// comes back as a note in the address, like the client's other forms.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { fileSupport } from "../../server/data/support";
import { allow } from "../../server/api-tokens";
import { currentSeat } from "../../server/seat";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const MIN = 60_000;

/** Files one entry; ends on the page with `r=ok` or `e=<code>`. */
export async function sendSupport(f: FormData) {
  const seat = await currentSeat();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]
    ?.trim() || "local";
  const lang = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  if (!allow(`support:${seat?.signer.userId ?? ip}`, 5, 10 * MIN)) {
    redirect("/support?e=too-many");
  }
  const message = text(f, "message");
  const r = message === "" ? { ok: false as const, code: "bad-input" }
    : await fileSupport(seat?.client ? seat : null, seat?.client ?? null,
      { topic: text(f, "topic"), email: text(f, "email"),
        order: text(f, "order"), message, lang, visitor: ip });
  redirect(r.ok ? "/support?r=ok" : `/support?e=${r.code}`);
}
