// The invented client: Nuqta Coffee Roasters, a speciality roaster in
// Dubai. Everything here is made up for this test. The website is a
// tiny page served from 127.0.0.1 so intake has something to read.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export const CLIENT = "nuqta-coffee";
export const PERIOD = "2026-12-01-31d";
export const NAME_EN = "Nuqta Coffee Roasters";
export const NAME_AR = "نقطة لتحميص القهوة";

export const PEOPLE = {
  owner: { userId: "u-nuqta-owner", name: "Hessa Al Mansoori",
    role: "client-owner" as const },
};

/** The words a post carries, English and Arabic. */
export const POST = {
  hookEn: "Roasted on Sunday, at your door by Thursday.",
  hookAr: "حُمِّصت يوم الأحد، وتصل إلى بابك يوم الخميس.",
  bodyEn: "Every bag carries its roast date, so you know what you "
    + "are brewing.",
  bodyAr: "على كل كيس تاريخ التحميص، لتعرف ما الذي تحضّره.",
  ctaEn: "Order in the link in our bio.",
  ctaAr: "اطلب من الرابط في صفحتنا.",
};

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${NAME_EN}</title></head><body>
<h1>${NAME_EN}</h1>
<p>We roast speciality coffee in Dubai every week and send it to your
door in five days. Single origins, blends and a subscription.</p>
<section lang="ar" dir="rtl"><h2>${NAME_AR}</h2>
<p>نحمّص القهوة المختصة في دبي كل أسبوع ونوصلها إلى بابك.</p></section>
<p>Contact: hello@nuqta.example</p></body></html>`;

/** Serves the client's page on 127.0.0.1; close it when done. */
export async function serveSite(): Promise<{ url: string;
  close: () => Promise<void>; hits: () => number }> {
  let n = 0;
  const s: Server = createServer((_q, r) => {
    n += 1;
    r.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    r.end(PAGE);
  });
  await new Promise<void>((ok) => s.listen(0, "127.0.0.1", ok));
  const port = (s.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}/`, hits: () => n,
    close: () => new Promise((ok) => s.close(() => ok())) };
}
