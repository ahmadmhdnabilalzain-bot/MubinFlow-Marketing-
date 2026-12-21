/** A break between two sections: a hairline that draws in from the
 * start, with a short label resting on it. */
export function ElCurtain(p: { label: string }) {
  return (
    <div className="mfe-curtain" role="separator" aria-label={p.label}>
      <span className="mfe-curtain-line" aria-hidden="true" />
      <span className="mfe-curtain-t">{p.label}</span>
      <span className="mfe-curtain-line" aria-hidden="true" />
    </div>
  );
}

/** A section that opens like a shutter: a cover sweeps off toward the
 * end of the line and the words under it settle. */
export function ElShutter(p: { title: string; text: string }) {
  return (
    <section className="mfe-shutter">
      <div className="mfe-shutter-body">
        <h3>{p.title}</h3>
        <p>{p.text}</p>
      </div>
      <span className="mfe-shutter-cover" aria-hidden="true" />
    </section>
  );
}
