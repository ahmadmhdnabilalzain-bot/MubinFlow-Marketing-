"use client";
// The last page: shown when the root layout itself fails, so it has no
// provider, no font file and no message file to lean on. It carries its
// own plain styles in the colours of the app, both languages, and the
// reference code only: no stack, no message from the error.
import { clientGroupShown, clientLine }
  from "../../../../org/client-arabic/lines";

const TITLE = clientLine("app-pages.problemTitle");
const BODY = clientLine("app-pages.problemBody");

export default function GlobalError({ error, reset }:
  { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en">
    <body style={{ margin: 0, minHeight: "100dvh", display: "grid",
      placeItems: "center", background: "#fbfaf7", color: "#17181c",
      font: "16px/1.6 system-ui, sans-serif" }}>
      <main role="alert" data-testid="global-problem" style={{
        maxWidth: "26rem", padding: "2rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "1.4rem", margin: "0 0 .5rem" }}>
          {TITLE.en}</h1>
        <p style={{ margin: "0 0 1rem" }}>{BODY.en}</p>
        {clientGroupShown("app-pages.problemTitle") ? <p dir="rtl"
          lang="ar" style={{ margin: "0 0 1.25rem" }}>
          {TITLE.ar} {BODY.ar}</p> : null}
        <button type="button" onClick={reset} style={{ minHeight: 44,
          padding: "0 1.25rem", border: 0, borderRadius: 12,
          background: "#0b6e63", color: "#fff", font: "inherit",
          cursor: "pointer" }}>Try again</button>
        {error.digest ? <p style={{ marginTop: "1.25rem", fontSize: ".85rem",
          opacity: 0.75 }}>Reference <span dir="ltr">{error.digest}</span>
        </p> : null}
      </main>
    </body>
  </html>;
}
