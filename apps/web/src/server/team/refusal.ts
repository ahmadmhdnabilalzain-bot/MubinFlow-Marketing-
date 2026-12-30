// Why a press was refused, in the page's own words, and the line the person
// typed: kept for one look in their own cookie, never in the address.
import { cookies } from "next/headers";

const KEPT = "team_refused";

export type Refusal = { subject: string; why: string; words: string };

/** The tool's reason, with its field names said as the buttons say them. */
export const plainWhy = (why: string): string => why
  .replace(/goOn: true/g, "“Run it again”")
  .replace(/settled: true/g, "“Dealt with”")
  .replace(/reply stop|"reply":\{"do":"stop"\}/g, "“Stop”")
  .replace(/\bgoOn\b/g, "“Run it again”")
  .replace(/\bsettled\b/g, "“Dealt with”");

export async function keepRefusal(r: Refusal): Promise<void> {
  (await cookies()).set(KEPT, JSON.stringify(r),
    { maxAge: 60, httpOnly: true, sameSite: "strict" });
}

export async function refusalKept(): Promise<Refusal | null> {
  try {
    const raw = (await cookies()).get(KEPT)?.value;
    return raw ? JSON.parse(raw) as Refusal : null;
  } catch { return null; }
}
