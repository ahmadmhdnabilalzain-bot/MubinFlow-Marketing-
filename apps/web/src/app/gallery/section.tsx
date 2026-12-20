/** A titled block of the gallery. */
export function Section({ id, title, children }: { id: string;
  title: string; children: React.ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-h`} className="mt-12">
    <h2 id={`${id}-h`} className="app-t-caption mb-4 font-medium uppercase">
      {title}</h2>
    {children}
  </section>;
}
