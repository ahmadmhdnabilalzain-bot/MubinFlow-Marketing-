import { TRAP } from "../../lib/spam-trap";

/** A field kept out of sight and out of the tab order: people leave it
 * empty, a program that fills every field does not. */
export function Honeypot() {
  return <div aria-hidden="true" data-testid="honeypot" style={{
    // clipped in place, not moved off to the side: a box far to the left
    // makes a right-to-left page scroll sideways
    position: "absolute", width: 1, height: 1, overflow: "hidden",
    clipPath: "inset(50%)", whiteSpace: "nowrap", margin: -1 }}>
    <label>Leave this field empty
      <input type="text" name={TRAP} tabIndex={-1} autoComplete="off"
        defaultValue="" /></label>
  </div>;
}
