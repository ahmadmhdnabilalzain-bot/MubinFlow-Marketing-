// What a person had typed when their press was refused: kept for one look
// in their own cookie, never in the address.
import { cookies } from "next/headers";

const KEPT = "team_film_typed";

export type Typed = { id: string; words: string };

export async function keepTyped(t: Typed): Promise<void> {
  (await cookies()).set(KEPT, JSON.stringify(t),
    { maxAge: 60, httpOnly: true, sameSite: "strict" });
}

export async function typedKept(): Promise<Typed | null> {
  try {
    const raw = (await cookies()).get(KEPT)?.value;
    return raw ? JSON.parse(raw) as Typed : null;
  } catch { return null; }
}
