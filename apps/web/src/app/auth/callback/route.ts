// Where the link in the e-mail comes back to: the code is exchanged
// with the verifier this browser kept, the address it proves is looked
// up in the product's own records, and a session is opened through the
// host's Identity. A code with no verifier, or an address the product
// does not know, opens nothing.
import { NextResponse, type NextRequest } from "next/server";
import { cookiePath, withBase } from "../../../lib/base-path";
import { authOf } from "../../../server/auth";
import { loadServer } from "../../../server/load";
import { config, kit } from "../../../server/host";
import { PKCE_COOKIE, SESSION_COOKIE } from "../../../server/seat";
import type { directoryOf } from "../../../server/directory";

const back = (req: NextRequest, error: string) => {
  const r = NextResponse.redirect(new URL(withBase(`/sign-in?error=${error}`),
    req.url), 303);
  r.cookies.delete({ name: PKCE_COOKIE, path: cookiePath("/auth") });
  return r;
};

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code") ?? "";
  const verifier = req.cookies.get(PKCE_COOKIE)?.value ?? "";
  const auth = authOf(config());
  if (!auth) return back(req, "no-provider");
  if (!code || !verifier) return back(req, "no-code");
  const v = await auth.provider.verify(code, verifier);
  if (!v.ok) return back(req, "link-failed");
  const k = await kit();
  const { directoryOf: make } = await loadServer<{ directoryOf:
    typeof directoryOf }>("directory.ts");
  const who = await make(k)(v.who.email.toLowerCase());
  if (!who) return back(req, "unknown-person");
  const s = k.signIn({ key: who.signer.userId, signer: who.signer,
    client: who.client });
  if (!s.ok) return back(req, "refused");
  const r = NextResponse.redirect(new URL(withBase("/"), req.url), 303);
  r.cookies.set(SESSION_COOKIE, s.session, { httpOnly: true,
    sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: cookiePath(), maxAge: 60 * 60 * 12 });
  r.cookies.delete({ name: PKCE_COOKIE, path: cookiePath("/auth") });
  return r;
}
