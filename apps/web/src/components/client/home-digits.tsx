// A number whose digits roll into place. The digits are drawn by the
// style sheet, so the page's text holds the number once.
export function HomeDigits({ value }: { value: string }) {
  return <>
    <span className="sr-only">{value}</span>
    <span aria-hidden className="home-digits">
      {[...value].map((c, i) => /\d/.test(c)
        ? <span key={i} className="home-digit"
          style={{ ["--d" as string]: Number(c) }} />
        : <span key={i}>{c}</span>)}
    </span>
  </>;
}
