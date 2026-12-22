// The live request inside a Cloudflare Worker (our own hosted form),
// which has no file system for the spend ledger and only sends the
// company its own form notes. Every other runtime takes the gated one.
// The edge has no `redirect: "error"`: a redirect is refused here.
export async function liveFetch(url: string, init: RequestInit) {
  const res = await fetch(url, { ...init, redirect: "manual" });
  if (res.status >= 300 && res.status < 400) {
    throw new Error("redirected");
  }
  return res;
}
