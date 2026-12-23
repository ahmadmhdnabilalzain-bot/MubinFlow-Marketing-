// How large a request may be. Only the pages whose forms send files
// take a large one; every other form and call is small. The streamed
// upload addresses are not here: they are outside the proxy and hold
// their own limits.
const MB = 1024 * 1024;
export const UPLOAD_LIMIT = 100 * MB;
export const FORM_LIMIT = MB;

/** The pages whose forms send files. */
const FILES = /^\/(client\/setup|client\/chat|join\/[^/]+)\/?$/;

/** Why a request's body is refused, or null. */
export function bodyRefused(method: string, pathname: string,
  headers: Headers): 411 | 413 | null {
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return null;
  const limit = FILES.test(pathname) ? UPLOAD_LIMIT : FORM_LIMIT;
  const length = headers.get("content-length");
  if (length === null) {
    return headers.has("transfer-encoding") ? 411 : null;
  }
  return Number(length) <= limit ? null : 413;
}
