// The intro wait (loader-intro): a strip along the foot of the screen
// that counts the real bytes of the order's own files. It never covers
// the page, so there is no curtain; the page is whole from the first
// byte. The assembler lists the files (props.manifest, with sizes).
import { mountLoader } from "@rt/web-b/loader";
import type { Adapter } from "../core";
import { href } from "../media/util";

interface Item { url: string; bytes: number }

export const loaderIntro: Adapter = (host, p, env) => {
  const list = (p["manifest"] as Item[] | undefined) ?? [];
  if (!list.length) throw new Error("this order holds no file to count");
  const h = mountLoader({ manifest: list.map((i) => ({ url: href(i.url),
    bytes: i.bytes })), lang: p["lang"] === "ar" ? "ar" : "en", env,
  host: host.ownerDocument.body, arabicDigits: !!p["arabicDigits"],
  capMs: p["capMs"] });
  return { dispose: () => h.dispose() };
};
