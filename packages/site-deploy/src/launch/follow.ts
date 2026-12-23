// A client's own domain may send a visitor on: the bare name to www, or
// http to https. A read follows that, and nothing that leaves the domain.
import type { Http } from "../http";
import { sameDomain } from "./domain";

export function following(http: Http, domain: string): Http {
  return async (r) => {
    const own = (u: URL) => sameDomain(u.hostname, domain);
    let url = new URL(r.url);
    if (r.method !== "GET" || !own(url)) return http(r);
    for (let n = 0; ; n++) {
      const res = await http({ maxBytes: 100_000_000, ...r, url: url.href,
        manual: true });
      const to = res.headers["location"];
      if (res.status < 300 || res.status > 399 || !to || n === 4) return res;
      const next = new URL(to, url);
      if (!own(next)) return res;
      url = next;
    }
  };
}
